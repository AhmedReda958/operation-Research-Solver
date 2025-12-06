import { Constraint } from '../utils/types';

interface InputFormProps {
  numVars: number;
  constraints: Constraint[];
  onNumVarsChange: (num: number) => void;
  onConstraintsChange: (constraints: Constraint[]) => void;
}

export default function InputForm({
  numVars,
  constraints,
  onNumVarsChange,
  onConstraintsChange,
}: InputFormProps) {
  const updateConstraint = (index: number, field: keyof Constraint, value: any) => {
    const newConstraints = [...constraints];
    if (field === 'coefficients') {
      newConstraints[index].coefficients = value;
    } else if (field === 'operator') {
      newConstraints[index].operator = value;
    } else if (field === 'rhs') {
      newConstraints[index].rhs = parseFloat(value) || 0;
    }
    onConstraintsChange(newConstraints);
  };

  const updateCoefficient = (constraintIndex: number, varIndex: number, value: string) => {
    const newConstraints = [...constraints];
    const coeffs = [...newConstraints[constraintIndex].coefficients];
    coeffs[varIndex] = parseFloat(value) || 0;
    newConstraints[constraintIndex].coefficients = coeffs;
    onConstraintsChange(newConstraints);
  };

  const addConstraint = () => {
    onConstraintsChange([
      ...constraints,
      {
        coefficients: new Array(numVars).fill(0),
        operator: '<=',
        rhs: 0,
      },
    ]);
  };

  const removeConstraint = (index: number) => {
    onConstraintsChange(constraints.filter((_, i) => i !== index));
  };

  return (
    <div className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Number of Variables
        </label>
        <input
          type="number"
          min="1"
          max="10"
          value={numVars}
          onChange={(e) => {
            const newNum = parseInt(e.target.value) || 1;
            onNumVarsChange(newNum);
            // Update constraints to match new number of variables
            onConstraintsChange(
              constraints.map(c => ({
                ...c,
                coefficients: c.coefficients.slice(0, newNum).concat(
                  new Array(Math.max(0, newNum - c.coefficients.length)).fill(0)
                ),
              }))
            );
          }}
          className="w-32 px-3 py-2 border border-gray-300 rounded-md"
        />
      </div>

      <div>
        <div className="flex justify-between items-center mb-2">
          <label className="block text-sm font-medium text-gray-700">
            Constraints
          </label>
          <button
            onClick={addConstraint}
            className="px-3 py-1 bg-blue-500 text-white rounded hover:bg-blue-600 text-sm"
          >
            Add Constraint
          </button>
        </div>

        <div className="space-y-3">
          {constraints.map((constraint, idx) => (
            <div key={idx} className="flex items-center gap-2 p-3 border border-gray-200 rounded">
              <div className="flex items-center gap-2 flex-1">
                {constraint.coefficients.map((coeff, varIdx) => (
                  <div key={varIdx} className="flex items-center gap-1">
                    <input
                      type="number"
                      step="0.1"
                      value={coeff}
                      onChange={(e) => updateCoefficient(idx, varIdx, e.target.value)}
                      className="w-20 px-2 py-1 border border-gray-300 rounded text-sm"
                      placeholder="0"
                    />
                    <span className="text-sm">x{varIdx + 1}</span>
                    {varIdx < numVars - 1 && <span className="text-sm">+</span>}
                  </div>
                ))}
              </div>

              <select
                value={constraint.operator}
                onChange={(e) => updateConstraint(idx, 'operator', e.target.value)}
                className="px-2 py-1 border border-gray-300 rounded text-sm"
              >
                <option value="<=">≤</option>
                <option value=">=">≥</option>
                <option value="=">=</option>
              </select>

              <input
                type="number"
                step="0.1"
                value={constraint.rhs}
                onChange={(e) => updateConstraint(idx, 'rhs', e.target.value)}
                className="w-20 px-2 py-1 border border-gray-300 rounded text-sm"
              />

              <button
                onClick={() => removeConstraint(idx)}
                className="px-2 py-1 bg-red-500 text-white rounded hover:bg-red-600 text-sm"
              >
                Remove
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

