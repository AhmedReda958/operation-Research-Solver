import { useState } from 'react';
import { solveTransportation } from '../utils/transportation';

export default function Transportation() {
  const [numSources, setNumSources] = useState(3);
  const [numDestinations, setNumDestinations] = useState(3);
  const [supplies, setSupplies] = useState<number[]>([10, 15, 20]);
  const [demands, setDemands] = useState<number[]>([12, 18, 15]);
  const [costs, setCosts] = useState<number[][]>([
    [2, 3, 4],
    [5, 2, 3],
    [4, 3, 2],
  ]);
  const [solution, setSolution] = useState<any>(null);

  const updateSupply = (index: number, value: string) => {
    const newSupplies = [...supplies];
    newSupplies[index] = parseFloat(value) || 0;
    setSupplies(newSupplies);
  };

  const updateDemand = (index: number, value: string) => {
    const newDemands = [...demands];
    newDemands[index] = parseFloat(value) || 0;
    setDemands(newDemands);
  };

  const updateCost = (i: number, j: number, value: string) => {
    const newCosts = costs.map(row => [...row]);
    newCosts[i][j] = parseFloat(value) || 0;
    setCosts(newCosts);
  };

  const handleSolve = () => {
    try {
      // Adjust arrays to match dimensions
      const adjustedSupplies = supplies.slice(0, numSources);
      const adjustedDemands = demands.slice(0, numDestinations);
      const adjustedCosts = costs.slice(0, numSources).map(row => row.slice(0, numDestinations));

      const result = solveTransportation({
        supplies: adjustedSupplies,
        demands: adjustedDemands,
        costs: adjustedCosts,
      });
      setSolution(result);
    } catch (error) {
      alert('Error solving: ' + (error as Error).message);
    }
  };

  const totalSupply = supplies.slice(0, numSources).reduce((a, b) => a + b, 0);
  const totalDemand = demands.slice(0, numDestinations).reduce((a, b) => a + b, 0);
  const isBalanced = Math.abs(totalSupply - totalDemand) < 0.01;

  return (
    <div className="container mx-auto p-6 max-w-7xl">
      <h1 className="text-3xl font-bold mb-6">Transportation Problem</h1>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-lg shadow-md">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-semibold">Problem Input</h2>
            <div className="flex gap-2 flex-wrap">
              <button
                onClick={() => {
                  setNumSources(3);
                  setNumDestinations(3);
                  setSupplies([10, 15, 20]);
                  setDemands([12, 18, 15]);
                  setCosts([
                    [2, 3, 4],
                    [5, 2, 3],
                    [4, 3, 2],
                  ]);
                  setSolution(null);
                }}
                className="px-3 py-1 bg-blue-100 text-blue-700 rounded hover:bg-blue-200 text-sm"
              >
                Example 1
              </button>
              <button
                onClick={() => {
                  setNumSources(3);
                  setNumDestinations(4);
                  setSupplies([20, 30, 25]);
                  setDemands([15, 20, 20, 20]);
                  setCosts([
                    [10, 2, 20, 11],
                    [12, 7, 9, 20],
                    [4, 14, 16, 18],
                  ]);
                  setSolution(null);
                }}
                className="px-3 py-1 bg-blue-100 text-blue-700 rounded hover:bg-blue-200 text-sm"
              >
                Example 2
              </button>
              <button
                onClick={() => {
                  setNumSources(2);
                  setNumDestinations(3);
                  setSupplies([50, 60]);
                  setDemands([30, 40, 40]);
                  setCosts([
                    [3, 2, 4],
                    [5, 3, 2],
                  ]);
                  setSolution(null);
                }}
                className="px-3 py-1 bg-blue-100 text-blue-700 rounded hover:bg-blue-200 text-sm"
              >
                Example 3
              </button>
            </div>
          </div>

          <div className="mb-4">
            <div className="flex gap-4 mb-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Sources
                </label>
                <input
                  type="number"
                  min="1"
                  max="10"
                  value={numSources}
                  onChange={(e) => {
                    const newNum = parseInt(e.target.value) || 1;
                    setNumSources(newNum);
                    setSupplies(prev => 
                      prev.slice(0, newNum).concat(new Array(Math.max(0, newNum - prev.length)).fill(0))
                    );
                    setCosts(prev => 
                      prev.slice(0, newNum).map(row => row.slice(0, numDestinations))
                        .concat(new Array(Math.max(0, newNum - prev.length)).fill(null).map(() => 
                          new Array(numDestinations).fill(0)
                        ))
                    );
                  }}
                  className="w-24 px-3 py-2 border border-gray-300 rounded-md"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Destinations
                </label>
                <input
                  type="number"
                  min="1"
                  max="10"
                  value={numDestinations}
                  onChange={(e) => {
                    const newNum = parseInt(e.target.value) || 1;
                    setNumDestinations(newNum);
                    setDemands(prev => 
                      prev.slice(0, newNum).concat(new Array(Math.max(0, newNum - prev.length)).fill(0))
                    );
                    setCosts(prev => 
                      prev.map(row => 
                        row.slice(0, newNum).concat(new Array(Math.max(0, newNum - row.length)).fill(0))
                      )
                    );
                  }}
                  className="w-24 px-3 py-2 border border-gray-300 rounded-md"
                />
              </div>
            </div>
          </div>

          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Supplies
            </label>
            <div className="flex gap-2 flex-wrap">
              {supplies.slice(0, numSources).map((supply, idx) => (
                <div key={idx} className="flex items-center gap-1">
                  <input
                    type="number"
                    step="0.1"
                    value={supply}
                    onChange={(e) => updateSupply(idx, e.target.value)}
                    className="w-20 px-2 py-1 border border-gray-300 rounded text-sm"
                  />
                  <span className="text-sm">S{idx + 1}</span>
                </div>
              ))}
            </div>
            <p className="text-sm text-gray-600 mt-1">Total: {totalSupply.toFixed(2)}</p>
          </div>

          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Demands
            </label>
            <div className="flex gap-2 flex-wrap">
              {demands.slice(0, numDestinations).map((demand, idx) => (
                <div key={idx} className="flex items-center gap-1">
                  <input
                    type="number"
                    step="0.1"
                    value={demand}
                    onChange={(e) => updateDemand(idx, e.target.value)}
                    className="w-20 px-2 py-1 border border-gray-300 rounded text-sm"
                  />
                  <span className="text-sm">D{idx + 1}</span>
                </div>
              ))}
            </div>
            <p className="text-sm text-gray-600 mt-1">Total: {totalDemand.toFixed(2)}</p>
          </div>

          {!isBalanced && (
            <div className="mb-4 p-3 bg-yellow-50 border border-yellow-200 rounded">
              <p className="text-yellow-800 text-sm">
                ⚠ Problem is not balanced. Supply: {totalSupply.toFixed(2)}, Demand: {totalDemand.toFixed(2)}
              </p>
            </div>
          )}

          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Cost Matrix
            </label>
            <div className="overflow-x-auto">
              <table className="min-w-full border-collapse border border-gray-300 text-sm">
                <thead>
                  <tr className="bg-gray-100">
                    <th className="border border-gray-300 px-2 py-1"></th>
                    {Array.from({ length: numDestinations }, (_, j) => (
                      <th key={j} className="border border-gray-300 px-2 py-1">
                        D{j + 1}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {costs.slice(0, numSources).map((row, i) => (
                    <tr key={i}>
                      <td className="border border-gray-300 px-2 py-1 font-semibold bg-gray-100">
                        S{i + 1}
                      </td>
                      {row.slice(0, numDestinations).map((cost, j) => (
                        <td key={j} className="border border-gray-300 px-2 py-1">
                          <input
                            type="number"
                            step="0.1"
                            value={cost}
                            onChange={(e) => updateCost(i, j, e.target.value)}
                            className="w-16 px-1 py-1 border border-gray-300 rounded text-center text-sm"
                          />
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <button
            onClick={handleSolve}
            className="w-full px-4 py-2 bg-green-500 text-white rounded hover:bg-green-600 font-semibold"
          >
            Solve
          </button>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-md">
          <h2 className="text-xl font-semibold mb-4">Solution</h2>
          {!solution ? (
            <p className="text-gray-500">Enter problem data and click Solve to see solution.</p>
          ) : (
            <div className="space-y-4">
              <div className="p-4 bg-green-50 border border-green-200 rounded">
                <p className="text-lg font-semibold text-green-800">
                  Total Cost: {solution.totalCost.toFixed(2)}
                </p>
              </div>

              <div>
                <h3 className="font-semibold mb-2">Allocation Matrix</h3>
                <div className="overflow-x-auto">
                  <table className="min-w-full border-collapse border border-gray-300 text-sm">
                    <thead>
                      <tr className="bg-gray-100">
                        <th className="border border-gray-300 px-2 py-1"></th>
                        {Array.from({ length: numDestinations }, (_, j) => (
                          <th key={j} className="border border-gray-300 px-2 py-1">
                            D{j + 1}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {solution.allocations.map((row: number[], i: number) => (
                        <tr key={i}>
                          <td className="border border-gray-300 px-2 py-1 font-semibold bg-gray-100">
                            S{i + 1}
                          </td>
                          {row.map((allocation, j) => (
                            <td
                              key={j}
                              className={`border border-gray-300 px-2 py-1 text-center ${
                                allocation > 0 ? 'bg-blue-100 font-semibold' : ''
                              }`}
                            >
                              {allocation > 0 ? allocation.toFixed(0) : '-'}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <div>
                <h3 className="font-semibold mb-2">Steps</h3>
                <div className="space-y-2 max-h-96 overflow-y-auto">
                  {solution.steps.map((step: any, idx: number) => (
                    <div key={idx} className="p-3 bg-gray-50 border border-gray-200 rounded text-sm">
                      <p className="font-semibold">Step {step.step}</p>
                      <p className="text-gray-700">{step.description}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

