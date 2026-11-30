import { Link } from 'react-router-dom'; import { useAuth } from '../auth.jsx';
export default function More() { const { user } = useAuth(); return (<section><h2>More</h2><ul className="links">
  <li><Link to="/projects">Projects and Reality Check</Link></li><li><Link to="/jan-sabha">Jan Sabha (community polls)</Link></li><li><Link to="/rights">Know your rights</Link></li>
  <li><Link to="/languages">Language support</Link></li>{['official', 'admin'].includes(user?.role) && <li><Link to="/official">Official desk</Link></li>}
  {['auditor', 'admin', 'official'].includes(user?.role) && <li><Link to="/auditor">Audit and exports</Link></li>}<li><Link to="/login">{user ? 'Switch account' : 'Sign in'}</Link></li></ul>
  <p className="note">BolSakshi is a prototype with demo data. It cannot prove corruption, certify construction quality or explain a delay unless a record says why.</p></section>); }
