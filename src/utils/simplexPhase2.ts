import { Constraint, SimplexTable } from './types';

export interface SimplexPhase2Input {
  objective: 'max' | 'min';
  objectiveCoeffs: number[];
  constraints: Constraint[];
  initialTable?: number[][];
  initialBasicVars?: string[];
}

export function solveSimplexPhase2(input: SimplexPhase2Input): SimplexTable[] {
  const steps: SimplexTable[] = [];
  const { objective, objectiveCoeffs, constraints, initialTable, initialBasicVars } = input;
  
  const numVars = objectiveCoeffs.length;
  const numConstraints = constraints.length;
  
  // Initialize table
  let table: number[][] = [];
  let basicVars: string[] = [];
  let cj: number[] = [...objectiveCoeffs];
  
  if (initialTable && initialBasicVars) {
    // Use provided initial table from Phase 1
    table = initialTable.map(row => [...row]);
    basicVars = [...initialBasicVars];
    
    // Remove artificial variable columns and update cj
    const numCols = table[0].length - 1;
    const artificialCols: number[] = [];
    
    // Find artificial variable columns
    for (let j = numVars; j < numCols; j++) {
      const hasNonZero = table.some(row => Math.abs(row[j]) > 1e-10);
      if (hasNonZero) {
        artificialCols.push(j);
      }
    }
    
    // Remove artificial columns
    artificialCols.reverse().forEach(col => {
      table.forEach(row => row.splice(col, 1));
      cj.splice(col, 1);
    });
    
    // Update basic variables (remove artificials)
    basicVars = basicVars.map((varName, idx) => {
      if (varName.startsWith('a')) {
        // Replace artificial with corresponding slack if possible
        return `s${idx + 1}`;
      }
      return varName;
    });
  } else {
    // Build table from scratch
    constraints.forEach((constraint, idx) => {
      const row: number[] = [...constraint.coefficients];
      
      if (constraint.operator === '<=') {
        for (let i = 0; i < numConstraints; i++) {
          row.push(i === idx ? 1 : 0);
        }
        basicVars.push(`s${idx + 1}`);
        cj.push(0);
      } else if (constraint.operator === '>=') {
        for (let i = 0; i < numConstraints; i++) {
          row.push(i === idx ? -1 : 0);
        }
        basicVars.push(`s${idx + 1}`);
        cj.push(0);
      } else {
        for (let i = 0; i < numConstraints; i++) {
          row.push(i === idx ? 1 : 0);
        }
        basicVars.push(`s${idx + 1}`);
        cj.push(0);
      }
      
      row.push(constraint.rhs);
      table.push(row);
    });
  }
  
  const numCols = table[0].length - 1;
  
  // Phase 2: Optimize original objective
  let iteration = 0;
  let isOptimal = false;
  
  while (!isOptimal && iteration < 100) {
    const cb: number[] = basicVars.map((varName) => {
      if (varName.startsWith('x')) {
        const varNum = parseInt(varName.substring(1)) - 1;
        return varNum >= 0 && varNum < cj.length ? cj[varNum] : 0;
      }
      return 0; // Slack variables have coefficient 0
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
    
    // Calculate Cj - Zj
    const cjZj: number[] = cj.slice(0, numCols).map((c, j) => {
      if (objective === 'max') {
        return c - zj[j];
      } else {
        return zj[j] - c; // For minimization
      }
    });
    
    // Check optimality
    if (objective === 'max') {
      isOptimal = cjZj.every(val => val <= 0);
    } else {
      isOptimal = cjZj.every(val => val >= 0);
    }
    
    // Find entering variable
    let enteringCol = -1;
    if (!isOptimal) {
      if (objective === 'max') {
        enteringCol = cjZj.findIndex(val => val > 0);
      } else {
        enteringCol = cjZj.findIndex(val => val < 0);
      }
    }
    
    // Find leaving variable
    let leavingRow = -1;
    if (enteringCol >= 0) {
      let minRatio = Infinity;
      for (let i = 0; i < table.length; i++) {
        if (table[i][enteringCol] > 0) {
          const ratio = table[i][numCols] / table[i][enteringCol];
          if (ratio >= 0 && ratio < minRatio) {
            minRatio = ratio;
            leavingRow = i;
          }
        }
      }
    }
    
    // Calculate solution
    const solution: number[] = new Array(numVars).fill(0);
    basicVars.forEach((varName, idx) => {
      if (varName.startsWith('x')) {
        const varNum = parseInt(varName.substring(1)) - 1;
        if (varNum >= 0 && varNum < numVars) {
          solution[varNum] = table[idx][numCols];
        }
      }
    });
    
    const objectiveValue = solution.reduce((sum, val, idx) => 
      sum + objectiveCoeffs[idx] * val, 0);
    
    steps.push({
      iteration,
      basicVars: [...basicVars],
      cj: [...cj],
      cb: [...cb],
      matrix: table.map(row => [...row]),
      zj: [...zj],
      cjZj: [...cjZj],
      solution: [...solution],
      objectiveValue,
      isOptimal,
      isFeasible: true,
      pivotRow: leavingRow >= 0 ? leavingRow : undefined,
      pivotCol: enteringCol >= 0 ? enteringCol : undefined,
      pivotElement: leavingRow >= 0 && enteringCol >= 0 
        ? table[leavingRow][enteringCol] 
        : undefined,
    });
    
    if (isOptimal || enteringCol < 0 || leavingRow < 0) {
      break;
    }
    
    // Perform pivot
    const pivot = table[leavingRow][enteringCol];
    
    // Update leaving row
    for (let j = 0; j <= numCols; j++) {
      table[leavingRow][j] /= pivot;
    }
    
    // Update other rows
    for (let i = 0; i < table.length; i++) {
      if (i !== leavingRow) {
        const factor = table[i][enteringCol];
        for (let j = 0; j <= numCols; j++) {
          table[i][j] -= factor * table[leavingRow][j];
        }
      }
    }
    
    // Update basic variable
    if (enteringCol < numVars) {
      basicVars[leavingRow] = `x${enteringCol + 1}`;
    } else {
      basicVars[leavingRow] = `s${enteringCol - numVars + 1}`;
    }
    
    iteration++;
  }
  
  return steps;
}

