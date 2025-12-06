import { TransportationProblem, TransportationSolution, TransportationStep } from './types';

export function solveTransportation(problem: TransportationProblem): TransportationSolution {
  const { supplies, demands, costs } = problem;
  const steps: TransportationStep[] = [];
  const allocations: number[][] = costs.map(row => row.map(() => 0));
  
  // Check if problem is balanced
  const totalSupply = supplies.reduce((a, b) => a + b, 0);
  const totalDemand = demands.reduce((a, b) => a + b, 0);
  
  let remainingSupply = [...supplies];
  let remainingDemand = [...demands];
  
  // Use Vogel's Approximation Method (VAM) for better initial solution
  let step = 0;
  
  while (remainingSupply.some(s => s > 0) && remainingDemand.some(d => d > 0)) {
    step++;
    
    // Calculate penalties (difference between two smallest costs)
    const rowPenalties: number[] = [];
    const colPenalties: number[] = [];
    
    // Row penalties
    for (let i = 0; i < costs.length; i++) {
      if (remainingSupply[i] > 0) {
        const rowCosts = costs[i]
          .map((cost, j) => remainingDemand[j] > 0 ? cost : Infinity)
          .filter(c => c !== Infinity)
          .sort((a, b) => a - b);
        if (rowCosts.length >= 2) {
          rowPenalties[i] = rowCosts[1] - rowCosts[0];
        } else if (rowCosts.length === 1) {
          rowPenalties[i] = rowCosts[0];
        } else {
          rowPenalties[i] = -1;
        }
      } else {
        rowPenalties[i] = -1;
      }
    }
    
    // Column penalties
    for (let j = 0; j < costs[0].length; j++) {
      if (remainingDemand[j] > 0) {
        const colCosts = costs
          .map((row, i) => remainingSupply[i] > 0 ? row[j] : Infinity)
          .filter(c => c !== Infinity)
          .sort((a, b) => a - b);
        if (colCosts.length >= 2) {
          colPenalties[j] = colCosts[1] - colCosts[0];
        } else if (colCosts.length === 1) {
          colPenalties[j] = colCosts[0];
        } else {
          colPenalties[j] = -1;
        }
      } else {
        colPenalties[j] = -1;
      }
    }
    
    // Find maximum penalty
    const maxRowPenalty = Math.max(...rowPenalties);
    const maxColPenalty = Math.max(...colPenalties);
    
    let bestI = -1;
    let bestJ = -1;
    let minCost = Infinity;
    
    if (maxRowPenalty >= maxColPenalty) {
      // Select row with maximum penalty
      const maxPenaltyRow = rowPenalties.indexOf(maxRowPenalty);
      // Find minimum cost in that row
      for (let j = 0; j < costs[0].length; j++) {
        if (remainingDemand[j] > 0 && costs[maxPenaltyRow][j] < minCost) {
          minCost = costs[maxPenaltyRow][j];
          bestI = maxPenaltyRow;
          bestJ = j;
        }
      }
    } else {
      // Select column with maximum penalty
      const maxPenaltyCol = colPenalties.indexOf(maxColPenalty);
      // Find minimum cost in that column
      for (let i = 0; i < costs.length; i++) {
        if (remainingSupply[i] > 0 && costs[i][maxPenaltyCol] < minCost) {
          minCost = costs[i][maxPenaltyCol];
          bestI = i;
          bestJ = maxPenaltyCol;
        }
      }
    }
    
    if (bestI < 0 || bestJ < 0) {
      // Fallback to minimum cost method
      for (let i = 0; i < costs.length; i++) {
        for (let j = 0; j < costs[0].length; j++) {
          if (remainingSupply[i] > 0 && remainingDemand[j] > 0 && costs[i][j] < minCost) {
            minCost = costs[i][j];
            bestI = i;
            bestJ = j;
          }
        }
      }
    }
    
    // Allocate
    const allocation = Math.min(remainingSupply[bestI], remainingDemand[bestJ]);
    allocations[bestI][bestJ] = allocation;
    remainingSupply[bestI] -= allocation;
    remainingDemand[bestJ] -= allocation;
    
    steps.push({
      step,
      description: `Allocated ${allocation} units from source ${bestI + 1} to destination ${bestJ + 1} (cost: ${costs[bestI][bestJ]})`,
      allocations: allocations.map(row => [...row]),
      remainingSupply: [...remainingSupply],
      remainingDemand: [...remainingDemand],
    });
  }
  
  // Calculate total cost
  const totalCost = allocations.reduce((sum, row, i) => 
    sum + row.reduce((rowSum, allocation, j) => 
      rowSum + allocation * costs[i][j], 0), 0);
  
  return {
    allocations,
    totalCost,
    steps,
  };
}

