import { Constraint, SimplexTable } from './types';

export interface SimplexPhase1Input {
  constraints: Constraint[];
}

export function solveSimplexPhase1(input: SimplexPhase1Input): SimplexTable[] {
  const steps: SimplexTable[] = [];
  const { constraints } = input;
  
  const numConstraints = constraints.length;
  const numVars = constraints[0]?.coefficients.length || 0;
  
  // Build table: [x1, x2, ..., xn, s1, s2, ..., sm, a1, a2, ..., ak, RHS]
  // Track which columns are which
  const colTypes: Array<'x' | 's' | 'a'> = [];
  const colIndices: { [key: string]: number } = {};
  
  // Original variables
  for (let i = 0; i < numVars; i++) {
    colTypes.push('x');
  }
  
  // Slack and artificial variables
  let colCounter = numVars;
  constraints.forEach((constraint, idx) => {
    if (constraint.operator === '<=') {
      colTypes.push('s');
      colIndices[`s${idx + 1}`] = colCounter;
      colCounter++;
    } else if (constraint.operator === '>=') {
      colTypes.push('s'); // Surplus (negative slack)
      colIndices[`sur${idx + 1}`] = colCounter;
      colCounter++;
      colTypes.push('a'); // Artificial
      colIndices[`a${idx + 1}`] = colCounter;
      colCounter++;
    } else {
      colTypes.push('a'); // Artificial for equality
      colIndices[`a${idx + 1}`] = colCounter;
      colCounter++;
    }
  });
  
  const numCols = colTypes.length;
  const rhsCol = numCols;
  
  // Initialize cj: 0 for all except artificials (which are 1 for minimization)
  const cj: number[] = new Array(numCols).fill(0);
  for (let i = 0; i < numCols; i++) {
    if (colTypes[i] === 'a') {
      cj[i] = 1; // Minimize sum of artificials
    }
  }
  
  // Build initial table
  let table: number[][] = [];
  let basicVars: string[] = [];
  
  constraints.forEach((constraint, idx) => {
    const row: number[] = new Array(numCols + 1).fill(0);
    
    // Original variables
    for (let i = 0; i < numVars; i++) {
      row[i] = constraint.coefficients[i];
    }
    
    // Add slack/surplus/artificial
    if (constraint.operator === '<=') {
      const sCol = colIndices[`s${idx + 1}`];
      row[sCol] = 1;
      basicVars.push(`s${idx + 1}`);
    } else if (constraint.operator === '>=') {
      const surCol = colIndices[`sur${idx + 1}`];
      const aCol = colIndices[`a${idx + 1}`];
      row[surCol] = -1;
      row[aCol] = 1;
      basicVars.push(`a${idx + 1}`);
    } else {
      const aCol = colIndices[`a${idx + 1}`];
      row[aCol] = 1;
      basicVars.push(`a${idx + 1}`);
    }
    
    row[rhsCol] = constraint.rhs;
    table.push(row);
  });
  
  // Phase 1: Minimize sum of artificial variables
  let iteration = 0;
  let isOptimal = false;
  
  while (!isOptimal && iteration < 100) {
    // Calculate CB (coefficients of basic variables)
    const cb: number[] = basicVars.map((varName) => {
      const colIdx = colIndices[varName];
      return colIdx !== undefined ? cj[colIdx] : 0;
    });
    
    // Calculate Zj
    const zj: number[] = [];
    for (let j = 0; j < numCols; j++) {
      let sum = 0;
      for (let i = 0; i < table.length; i++) {
        sum += cb[i] * table[i][j];
      }
      zj.push(sum);
    }
    
    // Calculate Cj - Zj (for minimization, optimal when all >= 0)
    const cjZj: number[] = cj.map((c, j) => c - zj[j]);
    
    // Check optimality
    const allNonNegative = cjZj.every(val => val >= -1e-10);
    
    // Calculate artificial variable sum in solution
    const artificialSum = basicVars.reduce((sum, varName, idx) => {
      if (varName.startsWith('a')) {
        return sum + Math.abs(table[idx][rhsCol]);
      }
      return sum;
    }, 0);
    
    if (allNonNegative) {
      // Check if any artificial variables are still in basis with non-zero value
      const hasNonZeroArtificial = basicVars.some((v, idx) => 
        v.startsWith('a') && Math.abs(table[idx][rhsCol]) > 1e-10
      );
      if (!hasNonZeroArtificial) {
        isOptimal = true;
      } else if (artificialSum < 1e-10) {
        isOptimal = true;
      }
    }
    
    // Find entering variable (most negative Cj - Zj)
    // Prefer non-artificial variables
    let enteringCol = -1;
    if (!allNonNegative) {
      let minCjZj = Infinity;
      let minCol = -1;
      
      // First try non-artificial variables
      for (let j = 0; j < numCols; j++) {
        if (colTypes[j] !== 'a' && cjZj[j] < minCjZj) {
          minCjZj = cjZj[j];
          minCol = j;
        }
      }
      
      // If no non-artificial found, use any negative
      if (minCol < 0) {
        for (let j = 0; j < numCols; j++) {
          if (cjZj[j] < minCjZj) {
            minCjZj = cjZj[j];
            minCol = j;
          }
        }
      }
      
      enteringCol = minCol;
    }
    
    // Find leaving variable (minimum ratio test)
    let leavingRow = -1;
    if (enteringCol >= 0) {
      let minRatio = Infinity;
      for (let i = 0; i < table.length; i++) {
        const pivotElement = table[i][enteringCol];
        if (pivotElement > 1e-10) {
          const ratio = table[i][rhsCol] / pivotElement;
          if (ratio >= 0 && ratio < minRatio) {
            minRatio = ratio;
            leavingRow = i;
          }
        }
      }
    }
    
    steps.push({
      iteration,
      basicVars: [...basicVars],
      cj: [...cj],
      cb: [...cb],
      matrix: table.map(row => [...row]),
      zj: [...zj],
      cjZj: [...cjZj],
      isOptimal,
      isFeasible: artificialSum < 1e-10,
      pivotRow: leavingRow >= 0 ? leavingRow : undefined,
      pivotCol: enteringCol >= 0 ? enteringCol : undefined,
      pivotElement: leavingRow >= 0 && enteringCol >= 0 
        ? table[leavingRow][enteringCol] 
        : undefined,
      message: artificialSum < 1e-10 ? 'Feasible solution found' : 
               `Artificial sum: ${artificialSum.toFixed(4)}`,
    });
    
    if (isOptimal || enteringCol < 0 || leavingRow < 0) {
      break;
    }
    
    // Perform pivot operation
    const pivot = table[leavingRow][enteringCol];
    
    if (Math.abs(pivot) < 1e-10) {
      break; // Avoid division by zero
    }
    
    // Normalize pivot row
    for (let j = 0; j <= rhsCol; j++) {
      table[leavingRow][j] /= pivot;
    }
    
    // Eliminate entering column from other rows
    for (let i = 0; i < table.length; i++) {
      if (i !== leavingRow) {
        const factor = table[i][enteringCol];
        for (let j = 0; j <= rhsCol; j++) {
          table[i][j] -= factor * table[leavingRow][j];
        }
      }
    }
    
    // Update basic variable name
    if (enteringCol < numVars) {
      basicVars[leavingRow] = `x${enteringCol + 1}`;
    } else {
      // Find the variable name for this column
      for (const [varName, colIdx] of Object.entries(colIndices)) {
        if (colIdx === enteringCol) {
          basicVars[leavingRow] = varName;
          break;
        }
      }
    }
    
    iteration++;
  }
  
  return steps;
}
