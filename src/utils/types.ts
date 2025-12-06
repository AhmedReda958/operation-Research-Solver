export interface Constraint {
  coefficients: number[];
  operator: '<=' | '>=' | '=';
  rhs: number;
}

export interface SimplexTable {
  iteration: number;
  basicVars: string[];
  cj: number[];
  cb: number[];
  matrix: number[][];
  zj: number[];
  cjZj: number[];
  ratio?: number[];
  pivotRow?: number;
  pivotCol?: number;
  pivotElement?: number;
  solution?: number[];
  objectiveValue?: number;
  isOptimal?: boolean;
  isFeasible?: boolean;
  message?: string;
}

export interface TransportationProblem {
  supplies: number[];
  demands: number[];
  costs: number[][];
}

export interface TransportationSolution {
  allocations: number[][];
  totalCost: number;
  steps: TransportationStep[];
}

export interface TransportationStep {
  step: number;
  description: string;
  allocations: number[][];
  remainingSupply: number[];
  remainingDemand: number[];
}

