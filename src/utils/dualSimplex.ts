import { Constraint, SimplexTable } from './types';

export interface DualSimplexInput {
  objective: 'max' | 'min';
  objectiveCoeffs: number[];
  constraints: Constraint[];
}

export function solveDualSimplex(input: DualSimplexInput): SimplexTable[] {
  const steps: SimplexTable[] = [];
  const { objective, objectiveCoeffs, constraints } = input;
  
  // Convert to standard form
  const numVars = objectiveCoeffs.length;
  const numConstraints = constraints.length;
  
  // Initialize table
  let table: number[][] = [];
  let basicVars: string[] = [];
  let cj: number[] = [...objectiveCoeffs];
  
  // Add slack/surplus variables
  constraints.forEach((constraint, idx) => {
    const row: number[] = [...constraint.coefficients];
    
    if (constraint.operator === '<=') {
      // Add slack variable
      for (let i = 0; i < numConstraints; i++) {
        row.push(i === idx ? 1 : 0);
      }
      basicVars.push(`s${idx + 1}`);
      cj.push(0);
    } else if (constraint.operator === '>=') {
      // Add surplus and artificial variable
      for (let i = 0; i < numConstraints; i++) {
        row.push(i === idx ? -1 : 0);
      }
      for (let i = 0; i < numConstraints; i++) {
        row.push(i === idx ? 1 : 0);
      }
      basicVars.push(`a${idx + 1}`);
      cj.push(0);
      cj.push(-1000); // Big M for artificial
    } else {
      // Equality constraint - add artificial variable
      for (let i = 0; i < numConstraints; i++) {
        row.push(i === idx ? 1 : 0);
      }
      basicVars.push(`a${idx + 1}`);
      cj.push(-1000); // Big M
    }
    
    row.push(constraint.rhs);
    table.push(row);
  });
  
  const numCols = table[0].length - 1; // Excluding RHS
  
  // Dual simplex iterations
  let iteration = 0;
  let isOptimal = false;
  
  while (!isOptimal && iteration < 100) {
    const cb: number[] = basicVars.map((_, idx) => {
      const varIdx = cj.length - numConstraints + idx;
      return varIdx < cj.length ? cj[varIdx] : 0;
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
      const val = objective === 'max' ? c - zj[j] : zj[j] - c;
      return val;
    });
    
    // Check if all RHS are non-negative (primal feasibility)
    const rhs = table.map(row => row[numCols]);
    const minRhs = Math.min(...rhs);
    
    if (minRhs >= 0) {
      // Check optimality
      const allPositive = cjZj.every(val => val >= 0);
      if (allPositive) {
        isOptimal = true;
      }
    }
    
    // Find leaving variable (most negative RHS)
    let leavingRow = -1;
    if (minRhs < 0) {
      leavingRow = rhs.indexOf(minRhs);
    }
    
    // Find entering variable
    let enteringCol = -1;
    if (leavingRow >= 0) {
      let minRatio = Infinity;
      for (let j = 0; j < numCols; j++) {
        if (table[leavingRow][j] < 0) {
          const ratio = cjZj[j] / Math.abs(table[leavingRow][j]);
          if (ratio < minRatio && ratio >= 0) {
            minRatio = ratio;
            enteringCol = j;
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
      isFeasible: minRhs >= 0,
      pivotRow: leavingRow >= 0 ? leavingRow : undefined,
      pivotCol: enteringCol >= 0 ? enteringCol : undefined,
      pivotElement: leavingRow >= 0 && enteringCol >= 0 
        ? table[leavingRow][enteringCol] 
        : undefined,
    });
    
    if (isOptimal || leavingRow < 0 || enteringCol < 0) {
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
    basicVars[leavingRow] = `x${enteringCol + 1}`;
    
    iteration++;
  }
  
  return steps;
}

