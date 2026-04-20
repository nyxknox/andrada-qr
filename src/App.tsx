import React from 'react';
import { Redirect, Route, Switch } from 'react-router-dom';
import { IonReactRouter } from '@ionic/react-router';

import Login               from './pages/Login';
import Register            from './pages/Register';
import AdminRegister       from './pages/AdminRegister';
import PendingApproval     from './pages/PendingApproval';
import Dashboard           from './pages/Dashboard';
import AdminDashboard      from './pages/AdminDashboard';
import Profile             from './pages/Profile';
import EditProfile         from './pages/EditProfile';
import GenerateCertificate from './pages/GenerateCertificate';
import GenerateTicket      from './pages/GenerateTicket';
import GenerateIdCard      from './pages/GenerateIdCard';
import QrRecords           from './pages/QrRecords';
import QrScanner           from './pages/QrScanner';
import ViewRecord          from './pages/ViewRecord';
import PrivateRoute        from './components/PrivateRoute';

const App: React.FC = () => (
  /* Replace IonApp + IonRouterOutlet with a plain div.
     IonApp sets position:fixed + overflow:hidden on the root which
     prevents Star Admin's layout from scrolling. */
  <div style={{ minHeight: '100vh', overflow: 'auto' }}>
    <IonReactRouter>
      {/* Switch instead of IonRouterOutlet — same routing, no Ionic scroll lock */}
      <Switch>

        {/* ── Public ── */}
        <Route exact path="/login"            component={Login} />
        <Route exact path="/register"         component={Register} />
        <Route exact path="/admin-register"   component={AdminRegister} />
        <Route exact path="/pending-approval" component={PendingApproval} />

        {/* ── Protected: any approved user ── */}
        <Route exact path="/dashboard">
          <PrivateRoute><Dashboard /></PrivateRoute>
        </Route>
        <Route exact path="/profile">
          <PrivateRoute><Profile /></PrivateRoute>
        </Route>
        <Route exact path="/edit-profile">
          <PrivateRoute><EditProfile /></PrivateRoute>
        </Route>
        <Route exact path="/generate-certificate">
          <PrivateRoute><GenerateCertificate /></PrivateRoute>
        </Route>
        <Route exact path="/generate-ticket">
          <PrivateRoute><GenerateTicket /></PrivateRoute>
        </Route>
        <Route exact path="/generate-id">
          <PrivateRoute><GenerateIdCard /></PrivateRoute>
        </Route>
        <Route exact path="/qr-records">
          <PrivateRoute><QrRecords /></PrivateRoute>
        </Route>
        <Route exact path="/qr-record/:id">
          <PrivateRoute><ViewRecord /></PrivateRoute>
        </Route>
        <Route exact path="/qr-scanner">
          <PrivateRoute><QrScanner /></PrivateRoute>
        </Route>

        {/* ── Admin only ── */}
        <Route exact path="/admin-dashboard">
          <PrivateRoute adminOnly><AdminDashboard /></PrivateRoute>
        </Route>

        {/* ── Default ── */}
        <Route exact path="/"><Redirect to="/login" /></Route>

      </Switch>
    </IonReactRouter>
  </div>
);

export default App;