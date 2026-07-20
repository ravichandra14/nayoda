import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthLayout } from './components/layout/AuthLayout';
import { DashboardLayout } from './components/layout/DashboardLayout';

import { LandingPage } from './pages/LandingPage';

import { Login } from './pages/auth/Login';
import { Register } from './pages/auth/Register';
import { VerifyEmail, ResetPassword } from './pages/auth/VerifyReset';

import { FreelancerHome } from './pages/freelancer/FreelancerHome';
import { ProfileBuilder } from './pages/freelancer/ProfileBuilder';
import { ProjectBrowse } from './pages/freelancer/ProjectBrowse';
import { BrowseProjectDetail } from './pages/freelancer/BrowseProjectDetail';
import { ProjectDetail } from './pages/freelancer/ProjectDetail';
import { Proposals } from './pages/freelancer/Proposals';
import { Earnings } from './pages/freelancer/Earnings';
import { Availability } from './pages/freelancer/Availability';

import { ClientHome } from './pages/client/ClientHome';
import { PostProject } from './pages/client/PostProject';
import { ProposalsReview } from './pages/client/ProposalsReview';
import { FreelancerProfile } from './pages/client/FreelancerProfile';
import { FreelancerSearch } from './pages/client/FreelancerSearch';
import { PaymentEscrow } from './pages/client/PaymentEscrow';

import { ProjectsList } from './pages/shared/ProjectsList';
import { ProjectProgress } from './pages/shared/ProjectProgress';
import { CompletedProject } from './pages/shared/CompletedProject';
import { Disputes } from './pages/shared/Disputes';
import { Notifications } from './pages/shared/Notifications';

import { AdminHome } from './pages/admin/AdminHome';
import { AdminUsers } from './pages/admin/AdminUsers';
import { AdminProjectApprovals } from './pages/admin/AdminProjectApprovals';
import { AdminDisputes } from './pages/admin/AdminDisputes';

// Placeholder Pages (To be built in later phases)
const Placeholder = ({ title }) => (
  <div className="container animate-fade-in" style={{ padding: '2rem 0' }}>
    <h1>{title}</h1>
    <p style={{ color: 'var(--color-text-muted)', marginTop: '0.5rem' }}>This page is under construction.</p>
  </div>
);

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Landing Page Route */}
        <Route path="/" element={<LandingPage />} />

        {/* Auth Routes */}
        <Route path="/auth" element={<AuthLayout />}>
          <Route path="login" element={<Login />} />
          <Route path="register" element={<Register />} />
          <Route path="verify" element={<VerifyEmail />} />
          <Route path="reset-password" element={<ResetPassword />} />
          <Route index element={<Navigate to="/auth/login" replace />} />
        </Route>

        {/* Freelancer Dashboard Routes */}
        <Route path="/freelancer" element={<DashboardLayout role="freelancer" />}>
          <Route index element={<FreelancerHome />} />
          <Route path="browse" element={<ProjectBrowse />} />
          <Route path="browse/:id" element={<BrowseProjectDetail />} />
          <Route path="project/:id" element={<ProjectDetail />} />
          <Route path="proposals" element={<Proposals />} />
          <Route path="projects" element={<ProjectsList />} />
          <Route path="projects/:id" element={<ProjectProgress />} />
          <Route path="projects/:id/completed" element={<CompletedProject />} />
          <Route path="earnings" element={<Earnings />} />
          <Route path="availability" element={<Availability />} />
          <Route path="disputes" element={<Disputes />} />
          <Route path="notifications" element={<Notifications />} />
          <Route path="settings" element={<ProfileBuilder />} />
        </Route>

        {/* Client Dashboard Routes */}
        <Route path="/client" element={<DashboardLayout role="client" />}>
          <Route index element={<ClientHome />} />
          <Route path="post-project" element={<PostProject />} />
          <Route path="browse" element={<FreelancerSearch />} />
          <Route path="freelancer/:id" element={<FreelancerProfile />} />
          <Route path="proposals" element={<ProposalsReview />} />
          <Route path="projects" element={<ProjectsList />} />
          <Route path="projects/:id" element={<ProjectProgress />} />
          <Route path="projects/:id/completed" element={<CompletedProject />} />
          <Route path="payments" element={<PaymentEscrow />} />
          <Route path="disputes" element={<Disputes />} />
          <Route path="notifications" element={<Notifications />} />
          <Route path="settings" element={<ProfileBuilder />} />
        </Route>

        {/* Admin Dashboard Routes */}
        <Route path="/admin" element={<DashboardLayout role="admin" />}>
          <Route index element={<AdminHome />} />
          <Route path="project-approvals" element={<AdminProjectApprovals />} />
          <Route path="users" element={<AdminUsers />} />
          <Route path="disputes" element={<AdminDisputes />} />
          <Route path="notifications" element={<Notifications />} />
          <Route path="settings" element={<ProfileBuilder />} />
        </Route>

        {/* Default Redirect */}
        <Route path="*" element={<Navigate to="/auth/login" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
