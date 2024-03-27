import { ActivityIndicator, Pressable, ScrollView, View } from "react-native";
import React from "react";
import Box from "../general/Box";
import {
  ArchiveAdd,
  ArchiveMinus,
  ArchiveTick,
  Eye,
  Heart,
  Message,
  User,
} from "iconsax-react-native";
import { Feather, Ionicons } from "@expo/vector-icons";
import { useTheme } from "@shopify/restyle";
import { Theme } from "../../theme";
import CustomButton from "../general/CustomButton";
import CustomText from "../general/CustomText";
import ColorizedText, { colorizeHashtags } from "../../utils/colorizeText";
import CustomVideoplayer from "../general/CustomVideoplayer";
import { Image } from "expo-image";
import { IPost } from "../../models/post";
import CommentSection from "./FeedsCardComponents/CommentSection";
import useToast from "../../hooks/useToast";
import { useModalState } from "../../states/modalState";
import { useUtilState } from "../../states/util";
import { useNavigation } from "@react-navigation/native";
import { useMutation, useQuery, useQueryClient } from "react-query";
import useCheckLoggedInState from "../../hooks/useCheckLoggedInState";
import { useDetailsState } from "../../states/userState";
import { URLS } from "../../services/urls";
import httpService, { IMAGE_BASE } from "../../utils/httpService";
import moment from "moment";
import { ArrowBigDown, ArrowBigUp } from "lucide-react-native";
import RepostCard from "../repost/RepostCard";
import PostDetails from "./PostDetails";
import RepostFeedCard from "./RepostCard";
import {TouchableOpacity} from "react-native-gesture-handler";
import ColorizeHashtagsAndUrls from "../../utils/colorizeText";

const FeedCard = ({
  post: activePost,
  showReactions = true,
}: {
  post?: IPost;
  showReactions?: boolean;
}) => {
  // React state
  const [showMore, setShowMore] = React.useState(false);
  const [showComment, setShowComment] = React.useState(false);
  const [showAll, setShowAll] = React.useState(false);
  const [post, setPost] = React.useState<IPost>({ ...activePost });
  const [images, setImages] = React.useState(
    activePost.post_images.map((item) => item.image_path)
  );
  const [showMoreTitle, setShowMoreTitle] = React.useState(false);

  const toast = useToast();

  const { setAll } = useModalState((state) => state);
  const { isDarkMode } = useUtilState((state) => state);
  const navigation = useNavigation<any>();
  const queryClient = useQueryClient();
  const { setAll: setModalState } = useModalState((state) => state);
  const { checkloggedInState } = useCheckLoggedInState();
  const { id: myId } = useDetailsState((state) => state);
  const theme = useTheme<Theme>();
  const des = colorizeHashtags(post.description);

  const {
    description,
    created_at,
    id,
    post_images,
    post_videos,
    view_count,
    upvotes_count,
    reactions_count,
    replies_count,
    repost_count,
    comments_count,
    tags,
    community_id,
    user: { name, profile_image, id: userId, username, isFollowing },
  } = post;

  // Queries
  const getData = useQuery(
    [`getPost${id}`, id],
    () => httpService.get(`${URLS.GET_SINGLE_POST}/${id}`),
    {
      refetchOnMount: true,
      onError: (error: any) => {
        toast.show(error.message, { type: "error" });
      },
      onSuccess: (data) => {
        const p: IPost = data.data.data;
        setPost(data.data.data);
      },
    }
  );

  // muatations
  const reactpost = useMutation({
    mutationFn: (data: any) =>
      httpService.post(`${URLS.REACT_TO_POST}`, { post_id: id, type: data }),
    onError: (error: any) => {
      toast.show(error.message, { type: "error" });
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries([`getPost${id}`]);
    },
  });

  const follow = useMutation({
    mutationFn: () =>
      httpService.post(`${URLS.FOLLOW_OR_UNFOLLOW_USER}/${userId}`),
    onError: (error: any) => {
      toast.show(error.message, { type: "error" });
    },
    onSuccess: (data) => {
      // queryClient.invalidateQueries([`getPost${id}`]);
      if (isFollowing === 1) {
        setPost({ ...post, user: { ...post.user, isFollowing: 0 } });
      } else {
        setPost({ ...post, user: { ...post.user, isFollowing: 1 } });
      }
    },
  });

  const upvote = useMutation({
    mutationFn: () => httpService.post(`${URLS.UPVOTE_POST}/${id}`),
    onError: (error: any) => {
      toast.show(error.message, { type: "error" });
    },
    onSuccess: (data) => {
      // queryClient.invalidateQueries([`getPost${id}`]);
    },
  });

  const downvote = useMutation({
    mutationFn: () => httpService.post(`${URLS.DOWN_VOTE_POST}/${id}`),
    onError: (error: any) => {
      toast.show(error.message, { type: "error" });
    },
    onSuccess: (data) => {
      // queryClient.invalidateQueries([`getPost${id}`]);
    },
  });

  const { mutate, isLoading } = useMutation({
    mutationFn: () => httpService.post(`${URLS.BOOKMARK_POST}/${post.id}`),
    onSuccess: (data) => {
      toast.show(data.data.message, { type: "success" });
      setPost({ ...post, is_bookmarked: post.is_bookmarked === 1 ? 0 : 1 });
      //setAll({ activePost: { ...activePost, is_bookmarked: activePost.is_bookmarked === 1 ?0:1 } });
    },
    onError: (error: any) => {
      toast.show(error.message, { type: "error" });
    },
  });

  const votepoll = useMutation({
    mutationFn: (data: any) => httpService.post(`${URLS.VOTE_POLL}`, data),
    onError: (error: any) => {
      toast.show(error.message, { type: "status" });
    },
    onSuccess: (data) => {
      if (data.data.message) {
        toast.show(data.data?.message, { type: "success" });
        setPost((prev) => ({ ...prev, has_voted_poll: 1 }));
        queryClient.invalidateQueries([`getPost${id}`]);
        return;
      } else {
        queryClient.invalidateQueries([`getPost${id}`]);
      }
    },
  });

  // functions
  const handleReaction = React.useCallback((type: "love" | "upvote") => {
    const check = checkloggedInState();
    if (check) {
      setPost((prev) => ({ ...prev, has_reacted: prev.has_reacted.length > 0 ? [1]:[]   }))
      reactpost.mutate(type);
    }
  }, []);

  const handleShare = React.useCallback(() => {
    const check = checkloggedInState();
    if (check) {
      setAll({ postId: id, showShare: true, activePost: post });
    }
  }, [id]);

  const handleUpVote = () => {
    const check = checkloggedInState();
    if (check) {
      setPost((prev) => ({ ...prev, has_upvoted: prev.has_upvoted === 0 ? 1:0, upvotes_count: prev.has_upvoted === 0 ? prev.upvotes_count + 1: prev.upvotes_count - 1, has_downvoted: prev.has_downvoted === 1 ? 0:0  }))
      upvote.mutate();
    }
  };

  const handleNavigate = () => {
    const check = checkloggedInState();
    if (check) {
      navigation.navigate("profile", { userId });
    }
  };

  const handleDownVote = () => {
    const check = checkloggedInState();
    if (check) {
      setPost((prev) => ({ ...prev, has_downvoted: prev.has_downvoted === 0 ? 1:0, has_upvoted: prev.has_upvoted === 1 ?0:0, upvotes_count:prev.has_downvoted === 0 ? prev.upvotes_count - 1:prev.upvotes_count  }))
      downvote.mutate();
    }
  };
  const openGallery = () => {
    const allVideoAndImage = [...post_images, ...post_videos];
    let theData = allVideoAndImage.map((item) => ({
      type: item.type,
      uri: `${IMAGE_BASE}${item.image_path || item.video_path}`,
    }));
    setModalState({
      showImageVideoSlider: true,
      imageVideoSliderData: [...theData],
    });
  };

  const getDate = () => {
    const today = moment();
    const targetData = moment(created_at).add(post.poll_duration, "days");
    const daysToGo = targetData.diff(today, "days");
    return daysToGo;
  };

  const vote = (poll_id: number) => {
    const check = checkloggedInState();
    if (check) {
      if (getDate() < 1) {
        toast.show("Poll has ended you cannot vote anymore", {
          type: "warning",
        });
        return;
      }
      const obj = {
        post_id: id,
        post_poll_id: poll_id,
      };
      votepoll.mutate(obj);
    }
  };

  const handleBookmark = () => {
    const check = checkloggedInState();
    if (check) {
      if (!isLoading) {
        mutate();
      }
    }
  };

  const handleFollow = () => {
    const check = checkloggedInState();
    if (check) {
      follow.mutate();
    }
  };

  return (
    <Box
      width="100%"
      bg={isDarkMode ? "secondaryBackGroundColor" : "mainBackGroundColor"}
      borderBottomWidth={0.3}
      borderTopWidth={0.3}
      borderBottomColor={isDarkMode ? "secondaryBackGroundColor" : "lightGrey"}
      borderTopColor={isDarkMode ? "secondaryBackGroundColor" : "lightGrey"}
      style={{ marginBottom: 15 }}
    >
      {/* HEADER SECTION */}
      <Box
        flexDirection="row"
        alignItems="flex-start"
        width="100%"
        justifyContent="space-between"
        paddingHorizontal="s"
        paddingVertical="m"
      >
        <Box flexDirection="row" flex={0.8} width="100%">
          {/* IMAGE BOX */}
          <Pressable onPress={() => handleNavigate()}>
            {profile_image !== null && (
              <Box
                width={32}
                height={32}
                borderRadius={17}
                borderWidth={1}
                borderColor="primaryColor"
                overflow="hidden"
              >
                <Image
                  source={{ uri: `${IMAGE_BASE}/${profile_image}` }}
                  contentFit="cover"
                  style={{
                    width: "100%",
                    height: "100%",
                  }}
                />
              </Box>
            )}
            {profile_image === null && (
              <Box
                width={32}
                height={32}
                borderRadius={17}
                borderWidth={1}
                justifyContent="center"
                alignItems="center"
                borderColor="primaryColor"
                overflow="hidden"
              >
                <Image source={require('../../../assets/images/dummy.jpeg')} style={{ width: '100%', height: '100%' }} />
                {/*<User variant="Bold" size={15} color={theme.colors.textColor} />*/}
              </Box>
            )}
          </Pressable>

          {/* DETAILS BOX */}
          <Box width={"100%"} marginLeft="s" overflow="hidden">
            {activePost.reposted_post.length < 1 && (
              <Box
                width={"100%"}
                flexWrap="wrap"
                flexDirection="row"
                alignItems="center"
              >
                <CustomText marginRight="s" variant="subheader" fontSize={14}>
                  <CustomText variant={'body'}  style={{ color: '#ffffff', fontSize: 14 }}>{name}</CustomText> <CustomText variant={'body'}  style={{ color: '#d1d5db', fontSize: 14 }}>@{username}</CustomText>
                  {community_id === null && tags.length === 1 && (
                    <>
                      <CustomText variant={'body'}  style={{ color: '#d1d5db', fontSize: 14 }}>tagged{" "}</CustomText>
                      <CustomText variant="subheader" fontSize={14}>
                        {tags[0].user.name}{" "}
                      </CustomText>
                    </>
                  )}
                  {community_id === null && tags.length > 1 && (
                    <>
                      <CustomText variant="xs"> tagged </CustomText>{" "}
                      <TouchableOpacity onPress={() => setAll({ tags, showTags: true })}>
                        <CustomText variant="subheader" fontSize={14} textDecorationLine={'underline'}>
                          {tags[0].user.username} and {tags.length - 1} others
                        </CustomText>
                      </TouchableOpacity>
                    </>
                  )}
                  {community_id !== null && tags.length < 1 && (
                    <>
                      <CustomText variant="xs"> Posted in </CustomText>
                        <CustomText variant="subheader" fontSize={14} marginTop={'m'} textDecorationLine={'underline'} onPress={() => navigation.navigate('community-username', { username: post?.community?.username })}>
                          {" "}
                          {post?.community?.name}
                        </CustomText>
                    </>
                  )}
                  {community_id !== null && tags.length === 1 && (
                    <>
                      <CustomText variant="xs"> Posted in </CustomText>
                      <CustomText variant="subheader" fontSize={14}>
                        {" "}
                        {post?.community?.name}
                      </CustomText>
                      tagged{" "}
                      <CustomText variant="subheader" fontSize={14}>
                        {tags[0].user.name}{" "}
                      </CustomText>
                    </>
                  )}
                  {community_id !== null && tags.length > 1 && (
                    <>
                      <CustomText variant="xs"> Posted in </CustomText>
                      <CustomText variant="subheader" fontSize={14}>
                        {" "}
                        {post?.community?.name}
                      </CustomText>
                      <CustomText variant="xs"> tagged </CustomText>{" "}
                      <CustomText variant="subheader" fontSize={14}>
                        {tags[0].user.username} and {tags.length - 1} others
                      </CustomText>
                    </>
                  )}
                </CustomText>
                {myId !== userId && (
                  <CustomButton
                    title={post.user.isFollowing === 1 ? "Following" : "Follow"}
                    isLoading={follow.isLoading}
                    height={22}
                    width={65}
                    spinnerColor={theme.colors.textColor}
                    onPress={handleFollow}
                    color={
                      isDarkMode ? "black" : theme.colors.fadedButtonBgColor
                    }
                    textColor={isDarkMode ? "white" : theme.colors.primaryColor}
                    variant="subheader"
                  />
                )}
              </Box>
            )}
            {activePost.reposted_post.length > 0 && (
              <Box
                width={"100%"}
                flexWrap="wrap"
                flexDirection="row"
                alignItems="center"
              >
                <CustomText marginRight="s" variant="subheader" fontSize={14}>
                  Reposted by {name} @{username}
                </CustomText>
              </Box>
            )}
            <TouchableOpacity onPress={() => navigation.navigate('post', { postId: post.id })}>
              <CustomText variant="body" fontSize={12} color="lightGrey">
                {moment(created_at).fromNow()}
              </CustomText>
            </TouchableOpacity>
          </Box>
        </Box>

        {showReactions && (
          <Box flexDirection="row">
            {myId !== userId && (
              <>
                <ArchiveAdd
                  size={20}
                  color={
                    post.is_bookmarked === 1
                      ? theme.colors.primaryColor
                      : theme.colors.textColor
                  }
                  onPress={handleBookmark}
                  variant={post.is_bookmarked === 1 ? "Bold" : "Outline"}
                />
              </>
            )}
            <Feather
              name="more-vertical"
              size={20}
              color={theme.colors.textColor}
              style={{ marginLeft: 10 }}
              onPress={() => setAll({ activePost: post, showPostAction: true })}
            />
          </Box>
        )}
      </Box>

      {/* CHECKING FOR REPOST */}

      {activePost.reposted_post.length > 0 && (
        <Box marginHorizontal="m">
          <Box
            paddingHorizontal="s"
            flexDirection="row"
            width={"100%"}
            flexWrap="wrap"
            marginBottom="m"
          >
            {/* <CustomText variant="subheader" fontSize={16}>
              This is the Text!!! #awayboi
            </CustomText> */}
            {post?.post_type === "question" && (
              <>
                {showMoreTitle ? (
                  <CustomText variant="header" fontSize={16}>
                    {post.repost_comment}
                  </CustomText>
                ) : post.repost_comment?.length > 150 ? (
                  <CustomText
                    variant="header"
                    fontSize={16}
                  >{`${post.repost_comment?.slice(0, 150)}...`}</CustomText>
                ) : (
                  <CustomText variant="header" fontSize={16}>
                    {post.repost_comment}
                  </CustomText>
                )}
                {post.repost_comment?.length > 150 && (
                  <CustomText
                    style={{ width: "100%" }}
                    onPress={() => setShowMoreTitle(!showMoreTitle)}
                    color={showMoreTitle ? "lightGrey" : "primaryColor"}
                  >
                    {showMoreTitle ? "Read less" : "Read more"}
                  </CustomText>
                )}
              </>
            )}
            {post?.repost_comment !== null && <Box height={10} width="100%" />}
            {showMore
              ? <ColorizeHashtagsAndUrls text={post?.repost_comment ?? ""} />
              : post?.repost_comment?.length > 150
              ? <ColorizeHashtagsAndUrls text={`${post?.repost_comment?.slice(0, 150)}...`} />
              : <ColorizeHashtagsAndUrls text={post?.repost_comment} />}
            {post?.repost_comment?.length > 150 && (
              <CustomText
                style={{ width: "100%" }}
                onPress={() => setShowMore(!showMore)}
                color={showMore ? "lightGrey" : "primaryColor"}
              >
                {showMore ? "Read less" : "Read more"}
              </CustomText>
            )}
          </Box>

          <RepostFeedCard
            post={activePost.reposted_post[0]}
            followLoading={follow.isLoading}
            handleBookmark={handleBookmark}
            handleFollow={handleFollow}
            handleNavigate={handleNavigate}
            showReactions={showReactions}
            vote={(id) => vote(id)}
          />
        </Box>
      )}

      {activePost.reposted_post.length < 1 && (
        <PostDetails post={activePost} vote={(id) => vote(id)} />
      )}

      {/* REACTIOONS */}

      {showReactions && (
        <Box width="100%" paddingHorizontal="s">
          <Box width={"100%"} borderTopWidth={0.3} borderTopColor="borderColor">
            {/* VIEW SECTION */}
            <Box flexDirection="row" alignItems="center" marginVertical="s">
              <Eye size={18} color={theme.colors.lightGrey} variant="Outline" />
              <CustomText
                fontSize={14}
                color="lightGrey"
                variant="body"
                marginLeft="s"
              >
                {post.view_count}
              </CustomText>
            </Box>

            {/* REACTION SECTION */}
            <Box width={"100%"} height={40} flexDirection="row">
              {/* MAIN REACTION BOX */}
              <Box
                width={"40%"}
                height={32}
                flexDirection="row"
                borderRadius={20}
                borderWidth={0.5}
                borderColor="borderColor"
              >
                {/* UPVOTE */}
                <Pressable
                  style={{
                    width: "70%",
                    height: "100%",
                    justifyContent: "center",
                    alignItems: "center",
                    flexDirection: "row",
                    borderRightWidth: 0.5,
                    borderRightColor: theme.colors.borderColor,
                  }}
                  onPress={handleUpVote}
                >
                  {/*{upvote.isLoading && (*/}
                  {/*  <ActivityIndicator*/}
                  {/*    size="small"*/}
                  {/*    color={theme.colors.primaryColor}*/}
                  {/*  />*/}
                  {/*)}*/}
                  { (
                    <>
                      {
                        <ArrowBigUp
                          size={20}
                          color={
                            post.has_upvoted === 0
                              ? theme.colors.textColor
                              : theme.colors.primaryColor
                          }
                          fill={
                            post.has_upvoted === 0
                              ? "transparent"
                              : theme.colors.primaryColor
                          }
                        />
                      }

                      <CustomText
                        variant="xs"
                        fontSize={12}
                        marginLeft="s"
                        color={
                          post.has_upvoted !== 0 ? "primaryColor" : "textColor"
                        }
                      >
                        {post.upvotes_count > 0 && post.upvotes_count} Upvote
                      </CustomText>
                    </>
                  )}
                </Pressable>

                {/* DOWNVOTE */}
                <Pressable
                  style={{
                    width: "30%",
                    height: "100%",
                    justifyContent: "center",
                    alignItems: "center",
                    flexDirection: "row",
                  }}
                  onPress={handleDownVote}
                >
                  { (
                    <>
                      {
                        //  <Image
                        //    source={require("../../../assets/images/arrows/down.png")}
                        //    contentFit="cover"
                        //    style={{ width: 20, height: 20 }}
                        //  />
                        <ArrowBigDown
                          size={20}
                          color={
                            post.has_downvoted === 0
                              ? theme.colors.textColor
                              : "red"
                          }
                          fill={
                            post.has_downvoted === 0 ? "transparent" : "red"
                          }
                        />
                      }
                      {/* {post.has_downvoted !== 0 && (
                       <Image
                         source={require("../../../assets/images/arrows/downfilled.png")}
                         contentFit="cover"
                         style={{ width: 20, height: 20 }}
                       />
                     )} */}
                    </>
                  )}
                  {/*{downvote.isLoading && (*/}
                  {/*  <ActivityIndicator*/}
                  {/*    size="small"*/}
                  {/*    color={theme.colors.primaryColor}*/}
                  {/*  />*/}
                  {/*)}*/}
                </Pressable>
              </Box>

              {/* REACTION LIKE, COMMENT AND SHARE SECTIOON */}
              <Box
                flex={1}
                width={"100%"}
                height={32}
                paddingLeft="m"
                flexDirection="row"
                justifyContent="space-between"
                alignItems="center"
              >
                <Box flexDirection="row">
                  <View
                    style={{
                      flexDirection: "row",
                      alignItems: "center",
                      marginHorizontal: 10,
                    }}

                  >
                    <TouchableOpacity
                        onPress={() => handleReaction("love")}
                    >
                      <Heart
                          size={20}
                          color={
                            post.has_reacted.length > 0
                                ? theme.colors.primaryColor
                                : theme.colors.textColor
                          }
                          variant={post.has_reacted.length > 0 ? "Bold" : "Outline"}
                      />
                    </TouchableOpacity>
                    <TouchableOpacity  onPress={() => {
                      if(reactions_count > 0) {
                        setModalState({ reactionType: 'POST', reactionId: post.id, showReactedUsers: true })
                      }}}>
                      <CustomText variant="body" marginLeft="s">
                        {reactions_count > 0 && reactions_count}
                      </CustomText>
                    </TouchableOpacity>
                  </View>

                  <Pressable
                    onPress={() => setShowComment((prev) => !prev)}
                    style={{
                      flexDirection: "row",
                      alignItems: "center",
                      marginHorizontal: 10,
                    }}
                  >
                    <Message
                      size={20}
                      color={
                        showComment
                          ? theme.colors.primaryColor
                          : theme.colors.textColor
                      }
                    />
                    <CustomText variant="body" marginLeft="s">
                      {post.comments_count > 0 &&
                        post.comments_count + post.replies_count}
                    </CustomText>
                  </Pressable>
                </Box>

                <Pressable
                  style={{
                    width: 30,
                    flexDirection: "row",
                    alignItems: "center",
                  }}
                  onPress={handleShare}
                >
                  <Ionicons
                    name="share-social-outline"
                    size={20}
                    color={theme.colors.textColor}
                  />
                  <CustomText variant="body">
                    {post.repost_count > 0 && post.repost_count}
                  </CustomText>
                </Pressable>
              </Box>
            </Box>
          </Box>
        </Box>
      )}

      {/* COMMENT SECTION */}
      {showComment && <CommentSection postId={post.id} />}
    </Box>
  );
};

export default FeedCard;
