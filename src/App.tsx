import { BrowserRouter as Router, Routes, Route, Link, useLocation } from 'react-router-dom';
import DualSimplex from './components/DualSimplex';
import SimplexPhase1 from './components/SimplexPhase1';
import SimplexPhase2 from './components/SimplexPhase2';
import Transportation from './components/Transportation';

function Navigation() {
  const location = useLocation();
  
  const navItems = [
    { path: '/dual-simplex', label: 'Dual Simplex' },
    { path: '/simplex-phase1', label: 'Simplex Phase 1' },
    { path: '/simplex-phase2', label: 'Simplex Phase 2' },
    { path: '/transportation', label: 'Transportation' },
  ];

  return (
    <nav className="bg-blue-600 text-white shadow-lg">
      <div className="container mx-auto px-6 py-4">
        <div className="flex items-center justify-between">
          <Link to="/" className="text-2xl font-bold">
            Operation Research Solver
          </Link>
          <div className="flex gap-4">
            {navItems.map((item) => (
              <Link
                key={item.path}
                to={item.path}
                className={`px-4 py-2 rounded transition-colors ${
                  location.pathname === item.path
                    ? 'bg-blue-700 font-semibold'
                    : 'hover:bg-blue-700'
                }`}
              >
                {item.label}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </nav>
  );
}

function Home() {
  return (
    <div className="container mx-auto p-6 max-w-4xl">
      <h1 className="text-4xl font-bold mb-6 text-center">Operation Research Solver</h1>
      <p className="text-lg text-gray-600 mb-8 text-center">
        Solve mathematical optimization problems with step-by-step solutions
      </p>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Link
          to="/dual-simplex"
          className="p-6 bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow border-2 border-blue-200 hover:border-blue-400"
        >
          <h2 className="text-2xl font-semibold mb-2 text-blue-600">Dual Simplex Method</h2>
          <p className="text-gray-600">
            Solve linear programming problems using the dual simplex algorithm with step-by-step iterations.
          </p>
        </Link>

        <Link
          to="/simplex-phase1"
          className="p-6 bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow border-2 border-green-200 hover:border-green-400"
        >
          <h2 className="text-2xl font-semibold mb-2 text-green-600">Simplex Phase 1</h2>
          <p className="text-gray-600">
            Find an initial feasible solution by minimizing artificial variables.
          </p>
        </Link>

        <Link
          to="/simplex-phase2"
          className="p-6 bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow border-2 border-purple-200 hover:border-purple-400"
        >
          <h2 className="text-2xl font-semibold mb-2 text-purple-600">Simplex Phase 2</h2>
          <p className="text-gray-600">
            Optimize the objective function starting from a feasible solution.
          </p>
        </Link>

        <Link
          to="/transportation"
          className="p-6 bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow border-2 border-orange-200 hover:border-orange-400"
        >
          <h2 className="text-2xl font-semibold mb-2 text-orange-600">Transportation Problem</h2>
          <p className="text-gray-600">
            Solve transportation problems using Vogel's Approximation Method.
          </p>
        </Link>
      </div>
    </div>
  );
}

function App() {
  return (
    <Router>
      <div className="min-h-screen bg-gray-50">
        <Navigation />
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/dual-simplex" element={<DualSimplex />} />
          <Route path="/simplex-phase1" element={<SimplexPhase1 />} />
          <Route path="/simplex-phase2" element={<SimplexPhase2 />} />
          <Route path="/transportation" element={<Transportation />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;

