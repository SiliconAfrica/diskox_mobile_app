// import { View, Text, Settings } from 'react-native'
import React, { useEffect } from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
// import Login from '../pages/login';
// import SignUp from '../pages/signup';
import onboarding from "../pages/onboarding";
import Setup from "../pages/set-up";
import CreatePost from "../pages/create-post";
import Profile from "../pages/profile";
import setting from "../pages/setting";
import notifications from "../pages/notifications";
import Chat from "../pages/chat";
import post from "../pages/post";
import BottomTabs from "./BottomTabs";
// import Sidebar from '../components/Sidebar';
import { useTheme } from "@shopify/restyle";
import { Theme } from "../theme";
import VerifyEmail from "../pages/verifyemail";
import CompleteSetup from "../pages/complete-setup";
import ResetPassword from "../pages/password-reset";
import Repost from "../pages/repost";
import Search from "../pages/search";
import ProfileSetting from "../pages/setting/pages/Profile";
import NotificaitionsSettings from "../pages/setting/pages/Notifications";
import Security from "../pages/setting/pages/Security";
import BlockedUsers from "../pages/setting/pages/Blocked";
import CommunitySettings from "../pages/bottomtabs/community/pages/CommunitySettings";
import { COMMUNITY_SETTING_TYPE } from "../enums/CommunitySettings";
import Referrals from "../pages/profile/pages/referrals";
import Announcements from "../pages/announcements";
import SingleAnnouncement from "../pages/singleAnnouncement";
import KnowledgeBase from "../pages/knowledgebase";
import SingleKnowledge from "../pages/singleKnowledge";
import { ICommunity } from "../models/Community";
import Interests from "../pages/interests";
import VerifyAccount from "../pages/verifyAccount";
import Bookmarks from "../pages/bookmarks";
import Hashtag from "../pages/hashtag";
import TrendingHashtags from "../pages/TrendingHastags";

import Register from "../pages/register";
import SignIn from "../pages/signin";
import FollowingPage from "../pages/following";
import EditPost from "../pages/create-post/EditPost";
import SelectCommunities from "../pages/selectCommunities";
import PostBySlug from "../pages/PostBySlug";
import SingleCommunity from "../pages/bottomtabs/community/pages/SingleCommunity";
import MentionProfile from "../pages/user";
import { getScreen } from "../utils/saveCurrentPosition";
import { useNavigation } from "@react-navigation/native";
import { PageType } from "../pages/login";
import ReferralWithdrawalHistory from "../pages/profile/pages/referralWithdrawalsHistory";
import PostBySlug from "../pages/PostBySlug";
import SingleCommunity from "../pages/bottomtabs/community/pages/SingleCommunity";
import MentionProfile from "../pages/user";

export type RootStackParamList = {
  home: undefined;
  onboarding: { showModal: 1 | 2 | undefined; addAccount?: boolean };
  login: undefined;
  "sign-up": undefined;
  "set-up": { showUsername?: boolean; userId?: number };
  "create-post": { origin?: string; communityId?: number };
  profile: { userId: number };
  "profile-setting": undefined;
  referrals: undefined;
  referralWithdrawalHistory: undefined;
  settings: undefined;
  announcements: undefined;
  singleAnnouncement: { announcementId: string };
  knowledgeBase: undefined;
  singleKnowledge: { knowledgeId: string };
  security: undefined;
  notifications: undefined;
  "blocked-users": undefined;
  chat: {
    userId: number;
    profile_image: string;
    username: string;
    last_seen: string;
  };
  post: { postId: number };
  register: undefined;
  "sign-in": { isAddingAccount: boolean };
  "verify-email": undefined;
  "complete-setup": undefined;
  "reset-password": undefined;
  repost: { id: number };
  search: undefined;
  blocked: undefined;
  "notifications-settings": undefined;
  list: undefined;
  categories: { shouldSelectCommunitiesNext: boolean };
  "select-communities": undefined;
  community: { id: number; data: ICommunity };
  "community-username": {username: string},
  "community-members": { id: number; username: string };
  "community-settings": {
    id: number;
    username: string;
    type: COMMUNITY_SETTING_TYPE;
  };
  verification: { id: number };
  bookmark: undefined;
  hashtag: { hashTag: string };
  "trending-hashtags": undefined;
  following: { id: number };
  "edit-post": { postId: number; type: number };
  "slug-post": { slug: string };
  "mention-profile": { username: string }
};

const RootStackNavigation = createNativeStackNavigator<RootStackParamList>();

/**
+ * Renders the main navigation component.
+ *
+ * @return {JSX.Element} The rendered main navigation component.
+ */
const MainNavigation = (): JSX.Element => {
  const theme = useTheme<Theme>();
  const navigation = useNavigation<PageType>();
  useEffect(() => {
    (async () => {
      const navigateTo = await getScreen();
      console.log(navigateTo, "plll");
      console.log(navigation, "xxx");
      if (navigateTo.screenName) {
        navigation.navigate(navigateTo.screenName, navigateTo.params);
      }
    })();
  }, []);
  return (
    // <RootStackNavigation.Navigator initialRouteName='home' drawerContent={(props) => <Sidebar {...props} />} screenOptions={{
    //   headerShown: false,
    //   drawerStyle: {
    //     backgroundColor: theme.colors.secondaryBackGroundColor,
    //   },

    // }}>
    <RootStackNavigation.Navigator
      initialRouteName="home"
      screenOptions={{
        headerShown: false,
      }}
    >
      {/* AUTHENTICATION FLOWS */}
      <RootStackNavigation.Group navigationKey="Authentication">
        <RootStackNavigation.Screen name="create-post" component={CreatePost} />
        <RootStackNavigation.Screen name="profile" component={Profile} />
        <RootStackNavigation.Screen
          name="profile-setting"
          component={ProfileSetting}
        />
        <RootStackNavigation.Screen name="referrals" component={Referrals} />
        <RootStackNavigation.Screen
          name="referralWithdrawalHistory"
          component={ReferralWithdrawalHistory}
        />
        <RootStackNavigation.Screen name="settings" component={setting} />
        <RootStackNavigation.Screen name="security" component={Security} />
        <RootStackNavigation.Screen
          name="verification"
          component={VerifyAccount}
        />
        <RootStackNavigation.Screen
          name="notifications"
          component={notifications}
        />
        <RootStackNavigation.Screen
          name="blocked-users"
          component={BlockedUsers}
        />
        <RootStackNavigation.Screen name="chat" component={Chat} />
        <RootStackNavigation.Screen name="repost" component={Repost} />
        <RootStackNavigation.Screen
          name="notifications-settings"
          component={NotificaitionsSettings}
        />
        <RootStackNavigation.Screen
          name="community-settings"
          component={CommunitySettings}
        />
        <RootStackNavigation.Screen name="categories" component={Interests} />
        <RootStackNavigation.Screen
          name="select-communities"
          component={SelectCommunities}
        />
      </RootStackNavigation.Group>

      {/* UNAUTHENTICATED FLOW */}
      <RootStackNavigation.Group navigationKey="Authentication">
        <RootStackNavigation.Screen name="home" component={BottomTabs} />
        <RootStackNavigation.Screen
          name="complete-setup"
          component={CompleteSetup}
        />
        {/* <RootStackNavigation.Screen name='login' component={Login} /> */}
        <RootStackNavigation.Screen name="register" component={Register} />
        <RootStackNavigation.Screen name="sign-in" component={SignIn} />
        <RootStackNavigation.Screen
          name="verify-email"
          component={VerifyEmail}
        />
        <RootStackNavigation.Screen name="onboarding" component={onboarding} />
        <RootStackNavigation.Screen name="set-up" component={Setup} />
        <RootStackNavigation.Screen
          name="reset-password"
          component={ResetPassword}
        />
        <RootStackNavigation.Screen name="post" component={post} />
        <RootStackNavigation.Screen name="search" component={Search} />
        <RootStackNavigation.Screen
          name="announcements"
          component={Announcements}
        />
        <RootStackNavigation.Screen
          name="singleAnnouncement"
          component={SingleAnnouncement}
        />
        <RootStackNavigation.Screen
          name="knowledgeBase"
          component={KnowledgeBase}
        />
        <RootStackNavigation.Screen
          name="singleKnowledge"
          component={SingleKnowledge}
        />
        <RootStackNavigation.Screen name="bookmark" component={Bookmarks} />
        <RootStackNavigation.Screen name="hashtag" component={Hashtag} />
        <RootStackNavigation.Screen
          name="trending-hashtags"
          component={TrendingHashtags}
        />

        <RootStackNavigation.Screen
          name="following"
          component={FollowingPage}
        />

        <RootStackNavigation.Screen
            name="slug-post"
            component={PostBySlug}
        />

        <RootStackNavigation.Screen
            name="community-username"
            component={SingleCommunity}
        />

        <RootStackNavigation.Screen
            name="mention-profile"
            component={MentionProfile}
        />

        <RootStackNavigation.Screen name="edit-post" component={EditPost} />
      </RootStackNavigation.Group>
    </RootStackNavigation.Navigator>
  );
};

export default MainNavigation;
