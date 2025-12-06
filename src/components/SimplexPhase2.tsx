import { useState } from 'react';
import { Constraint } from '../utils/types';
import { solveSimplexPhase2 } from '../utils/simplexPhase2';
import StepTable from './StepTable';
import InputForm from './InputForm';

export default function SimplexPhase2() {
  const [numVars, setNumVars] = useState(2);
  const [objective, setObjective] = useState<'max' | 'min'>('max');
  const [objectiveCoeffs, setObjectiveCoeffs] = useState<number[]>([3, 2]);
  const [constraints, setConstraints] = useState<Constraint[]>([
    { coefficients: [1, 1], operator: '<=', rhs: 10 },
    { coefficients: [2, 1], operator: '<=', rhs: 15 },
  ]);
  const [steps, setSteps] = useState<any[]>([]);

  const handleSolve = () => {
    try {
      const result = solveSimplexPhase2({
        objective,
        objectiveCoeffs: objectiveCoeffs.slice(0, numVars),
        constraints: constraints.map(c => ({
          ...c,
          coefficients: c.coefficients.slice(0, numVars),
        })),
      });
      setSteps(result);
    } catch (error) {
      alert('Error solving: ' + (error as Error).message);
    }
  };

  return (
    <div className="container mx-auto p-6 max-w-7xl">
      <h1 className="text-3xl font-bold mb-6">Simplex Method - Phase 2</h1>
      <p className="text-gray-600 mb-6">
        Phase 2 optimizes the objective function starting from a feasible solution (from Phase 1 or standard form).
      </p>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-lg shadow-md">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-semibold">Problem Input</h2>
            <div className="flex gap-2">
              <button
                onClick={() => {
                  setNumVars(2);
                  setObjective('max');
                  setObjectiveCoeffs([3, 2]);
                  setConstraints([
                    { coefficients: [1, 1], operator: '<=', rhs: 10 },
                    { coefficients: [2, 1], operator: '<=', rhs: 15 },
                  ]);
                  setSteps([]);
                }}
                className="px-3 py-1 bg-blue-100 text-blue-700 rounded hover:bg-blue-200 text-sm"
              >
                Example 1
              </button>
              <button
                onClick={() => {
                  setNumVars(2);
                  setObjective('min');
                  setObjectiveCoeffs([2, 3]);
                  setConstraints([
                    { coefficients: [1, 2], operator: '<=', rhs: 8 },
                    { coefficients: [3, 1], operator: '<=', rhs: 9 },
                    { coefficients: [1, 1], operator: '<=', rhs: 6 },
                  ]);
                  setSteps([]);
                }}
                className="px-3 py-1 bg-blue-100 text-blue-700 rounded hover:bg-blue-200 text-sm"
              >
                Example 2
              </button>
              <button
                onClick={() => {
                  setNumVars(3);
                  setObjective('max');
                  setObjectiveCoeffs([5, 4, 3]);
                  setConstraints([
                    { coefficients: [2, 1, 1], operator: '<=', rhs: 20 },
                    { coefficients: [1, 3, 2], operator: '<=', rhs: 25 },
                    { coefficients: [1, 1, 1], operator: '<=', rhs: 15 },
                  ]);
                  setSteps([]);
                }}
                className="px-3 py-1 bg-blue-100 text-blue-700 rounded hover:bg-blue-200 text-sm"
              >
                Example 3
              </button>
            </div>
          </div>

          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Objective Function ({objective === 'max' ? 'Maximize' : 'Minimize'})
            </label>
            <div className="flex items-center gap-2 mb-2">
              <select
                value={objective}
                onChange={(e) => setObjective(e.target.value as 'max' | 'min')}
                className="px-3 py-2 border border-gray-300 rounded-md"
              >
                <option value="max">Maximize</option>
                <option value="min">Minimize</option>
              </select>
            </div>
            <div className="flex items-center gap-2 flex-wrap">
              {objectiveCoeffs.slice(0, numVars).map((coeff, idx) => (
                <div key={idx} className="flex items-center gap-1">
                  <input
                    type="number"
                    step="0.1"
                    value={coeff}
                    onChange={(e) => {
                      const newCoeffs = [...objectiveCoeffs];
                      newCoeffs[idx] = parseFloat(e.target.value) || 0;
                      setObjectiveCoeffs(newCoeffs);
                    }}
                    className="w-20 px-2 py-1 border border-gray-300 rounded text-sm"
                  />
                  <span className="text-sm">x{idx + 1}</span>
                  {idx < numVars - 1 && <span className="text-sm">+</span>}
                </div>
              ))}
            </div>
          </div>

          <InputForm
            numVars={numVars}
            constraints={constraints}
            onNumVarsChange={(num) => {
              setNumVars(num);
              setObjectiveCoeffs(prev => 
                prev.slice(0, num).concat(new Array(Math.max(0, num - prev.length)).fill(0))
              );
            }}
            onConstraintsChange={setConstraints}
          />

          <button
            onClick={handleSolve}
            className="mt-6 w-full px-4 py-2 bg-green-500 text-white rounded hover:bg-green-600 font-semibold"
          >
            Solve Phase 2
          </button>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-md">
          <h2 className="text-xl font-semibold mb-4">Solution Steps</h2>
          {steps.length === 0 ? (
            <p className="text-gray-500">Enter problem data and click Solve to see steps.</p>
          ) : (
            <div className="space-y-6">
              {steps.map((step, idx) => (
                <StepTable key={idx} table={step} numVars={numVars} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

