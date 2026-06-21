import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Layout from '@/components/Layout';
import Wardrobe from '@/pages/Wardrobe';
import ClothingDetail from '@/pages/ClothingDetail';
import AddClothing from '@/pages/AddClothing';
import EditClothing from '@/pages/EditClothing';
import WashFilter from '@/pages/WashFilter';
import LaundryBasket from '@/pages/LaundryBasket';
import SymbolsGuide from '@/pages/SymbolsGuide';
import Incidents from '@/pages/Incidents';
import AddIncident from '@/pages/AddIncident';
import IncidentDetail from '@/pages/IncidentDetail';
import Dashboard from '@/pages/Dashboard';

export default function App() {
  return (
    <Router>
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<Wardrobe />} />
          <Route path="/clothing/add" element={<AddClothing />} />
          <Route path="/clothing/:id" element={<ClothingDetail />} />
          <Route path="/clothing/:id/edit" element={<EditClothing />} />
          <Route path="/wash-filter" element={<WashFilter />} />
          <Route path="/laundry-basket" element={<LaundryBasket />} />
          <Route path="/symbols" element={<SymbolsGuide />} />
          <Route path="/incidents" element={<Incidents />} />
          <Route path="/incidents/add" element={<AddIncident />} />
          <Route path="/incidents/:id" element={<IncidentDetail />} />
          <Route path="/dashboard" element={<Dashboard />} />
        </Route>
      </Routes>
    </Router>
  );
}
