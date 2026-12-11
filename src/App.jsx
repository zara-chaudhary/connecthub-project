import { Link, Route, Routes } from "react-router-dom";
import AppLayout from "./components/AppLayout";
import { LoginPage, RegisterPage, ForgotPage, VerifyPage } from "./pages/AuthPages";
import {
  LandingPage,
  AboutPage,
  FeaturesPage,
  PrivacyPage,
  TermsPage,
  GuidelinesPage,
  ContactPage
} from "./pages/PublicPages";
import {
  DashboardPage,
  FeedPage,
  CreatePostPage,
  EditPostPage,
  PostDetailPage,
  ExplorePage,
  TrendingPage,
  HashtagPage,
  SearchPage
} from "./pages/FeedPages";
import {
  ProfilePage,
  EditProfilePage,
  ConnectionsPage,
  SavedPage,
  LikedPage
} from "./pages/ProfilePages";
import {
  NotificationsPage,
  MessagesPage,
  ChatPage,
  NewMessagePage
} from "./pages/MessagingPages";
import {
  CommunitiesPage,
  CommunityDetailPage,
  CreateCommunityPage,
  ManageCommunityPage
} from "./pages/CommunityPages";
import {
  SettingsPage,
  FeedPreferencesPage,
  AppearancePage
} from "./pages/SettingsPages";
import { AdminPage } from "./pages/AdminPage";

function NotFound() {
  return (
    <div className="not-found">
      <h1>404</h1>
      <p>This page doesn't exist on Honysta.</p>
      <Link to="/feed">Return to Honysta</Link>
    </div>
  );
}

export default function App() {
  return (
    <Routes>
      {/* Public & Authentication */}
      <Route path="/" element={<LandingPage />} />
      <Route path="/about" element={<AboutPage />} />
      <Route path="/features" element={<FeaturesPage />} />
      <Route path="/privacy" element={<PrivacyPage />} />
      <Route path="/terms" element={<TermsPage />} />
      <Route path="/guidelines" element={<GuidelinesPage />} />
      <Route path="/contact" element={<ContactPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route path="/forgot-password" element={<ForgotPage />} />
      <Route path="/verify-email" element={<VerifyPage />} />

      {/* Main Authenticated App Shell */}
      <Route element={<AppLayout />}>
        <Route path="/app" element={<DashboardPage />} />
        <Route path="/dashboard" element={<DashboardPage />} />
        <Route path="/feed" element={<FeedPage />} />
        <Route path="/create-post" element={<CreatePostPage />} />
        <Route path="/posts/:postId" element={<PostDetailPage />} />
        <Route path="/posts/:postId/edit" element={<EditPostPage />} />
        <Route path="/explore" element={<ExplorePage />} />
        <Route path="/trending" element={<TrendingPage />} />
        <Route path="/hashtag/:tag" element={<HashtagPage />} />
        <Route path="/search" element={<SearchPage />} />

        {/* Profiles & Connections */}
        <Route path="/profile" element={<ProfilePage />} />
        <Route path="/profile/:userId" element={<ProfilePage />} />
        <Route path="/users/:userId" element={<ProfilePage />} />
        <Route path="/settings/profile" element={<EditProfilePage />} />
        <Route path="/profile/:userId/connections" element={<ConnectionsPage />} />
        <Route path="/followers" element={<ConnectionsPage filter="followers" />} />
        <Route path="/following" element={<ConnectionsPage filter="following" />} />
        <Route path="/saved" element={<SavedPage />} />
        <Route path="/liked" element={<LikedPage />} />

        {/* Messaging & Notifications */}
        <Route path="/notifications" element={<NotificationsPage />} />
        <Route path="/messages" element={<MessagesPage />} />
        <Route path="/messages/new" element={<NewMessagePage />} />
        <Route path="/messages/:conversationId" element={<ChatPage />} />

        {/* Communities */}
        <Route path="/communities" element={<CommunitiesPage />} />
        <Route path="/communities/create" element={<CreateCommunityPage />} />
        <Route path="/communities/:communityId" element={<CommunityDetailPage />} />
        <Route path="/communities/:communityId/manage" element={<ManageCommunityPage />} />

        {/* Settings & Feed/Wellbeing */}
        <Route path="/settings" element={<SettingsPage />} />
        <Route path="/settings/feed" element={<FeedPreferencesPage />} />
        <Route path="/settings/appearance" element={<AppearancePage />} />

        {/* Admin */}
        <Route path="/admin" element={<AdminPage />} />
      </Route>

      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
