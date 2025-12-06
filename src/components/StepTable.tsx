import { SimplexTable } from '../utils/types';

interface StepTableProps {
  table: SimplexTable;
  numVars: number;
}

export default function StepTable({ table, numVars }: StepTableProps) {
  const { basicVars, cj, cb, matrix, zj, cjZj, pivotRow, pivotCol, solution, objectiveValue } = table;
  
  const numCols = matrix[0]?.length || 0;
  const rhsCol = numCols - 1;
  
  return (
    <div className="overflow-x-auto my-4">
      <div className="mb-2">
        <span className="font-semibold">Iteration {table.iteration}</span>
        {solution && (
          <span className="ml-4 text-blue-600">
            Solution: [{solution.slice(0, numVars).map((v, i) => `x${i + 1}=${v.toFixed(2)}`).join(', ')}]
          </span>
        )}
        {objectiveValue !== undefined && (
          <span className="ml-4 text-green-600 font-semibold">
            Objective Value: {objectiveValue.toFixed(2)}
          </span>
        )}
        {table.isOptimal && (
          <span className="ml-4 text-green-600 font-bold">✓ Optimal Solution Found</span>
        )}
        {table.message && (
          <span className="ml-4 text-gray-600">{table.message}</span>
        )}
      </div>
      
      <table className="min-w-full border-collapse border border-gray-300 text-sm">
        <thead>
          <tr className="bg-gray-100">
            <th className="border border-gray-300 px-2 py-1">Cj</th>
            <th className="border border-gray-300 px-2 py-1">CB</th>
            <th className="border border-gray-300 px-2 py-1">Basic</th>
            {Array.from({ length: numCols - 1 }, (_, j) => (
              <th
                key={j}
                className={`border border-gray-300 px-2 py-1 ${
                  pivotCol === j ? 'bg-yellow-200' : ''
                }`}
              >
                {j < numVars ? `x${j + 1}` : `s${j - numVars + 1}`}
                <br />
                <span className="text-xs text-gray-600">({cj[j]?.toFixed(2) || 0})</span>
              </th>
            ))}
            <th className="border border-gray-300 px-2 py-1">RHS</th>
          </tr>
        </thead>
        <tbody>
          {matrix.map((row, i) => (
            <tr
              key={i}
              className={pivotRow === i ? 'bg-yellow-100' : ''}
            >
              <td className="border border-gray-300 px-2 py-1 text-center">
                {cb[i]?.toFixed(2) || '0'}
              </td>
              <td className="border border-gray-300 px-2 py-1 text-center">
                {cb[i]?.toFixed(2) || '0'}
              </td>
              <td className="border border-gray-300 px-2 py-1 font-semibold">
                {basicVars[i]}
              </td>
              {row.slice(0, rhsCol).map((val, j) => (
                <td
                  key={j}
                  className={`border border-gray-300 px-2 py-1 text-center ${
                    pivotRow === i && pivotCol === j ? 'bg-yellow-300 font-bold' : ''
                  }`}
                >
                  {val.toFixed(2)}
                </td>
              ))}
              <td className="border border-gray-300 px-2 py-1 text-center font-semibold">
                {row[rhsCol].toFixed(2)}
              </td>
            </tr>
          ))}
          <tr className="bg-blue-50">
            <td colSpan={3} className="border border-gray-300 px-2 py-1 font-semibold">
              Zj
            </td>
            {zj.slice(0, rhsCol).map((val, j) => (
              <td key={j} className="border border-gray-300 px-2 py-1 text-center">
                {val.toFixed(2)}
              </td>
            ))}
            <td className="border border-gray-300 px-2 py-1"></td>
          </tr>
          <tr className="bg-green-50">
            <td colSpan={3} className="border border-gray-300 px-2 py-1 font-semibold">
              Cj - Zj
            </td>
            {cjZj.slice(0, rhsCol).map((val, j) => (
              <td
                key={j}
                className={`border border-gray-300 px-2 py-1 text-center ${
                  val < 0 ? 'text-red-600' : val > 0 ? 'text-green-600' : ''
                }`}
              >
                {val.toFixed(2)}
              </td>
            ))}
            <td className="border border-gray-300 px-2 py-1"></td>
          </tr>
        </tbody>
      </table>
      
      {pivotRow !== undefined && pivotCol !== undefined && (
        <div className="mt-2 text-sm text-gray-600">
          Pivot: Row {pivotRow + 1}, Column {pivotCol + 1} (Element: {table.pivotElement?.toFixed(2)})
        </div>
      )}
    </div>
  );
}

