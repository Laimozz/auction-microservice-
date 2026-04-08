import './globalStyles.css';
import AppRoutes from './routes/AppRoutes';

/**
 * Root component — chỉ import global CSS và render routing
 */
const App = () => {
  return <AppRoutes />;
};

export default App;