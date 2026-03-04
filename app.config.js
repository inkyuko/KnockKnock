module.exports = {
  expo: {
    name: "Knock Knock",
    slug: "knock-knock",
    version: "0.1.0",
    scheme: "knockknock",
    orientation: "portrait",
    userInterfaceStyle: "light",
    ios: {
      supportsTablet: true,
      infoPlist: {
        NSCameraUsageDescription: "미션 인증 사진 촬영을 위해 카메라를 사용합니다.",
        NSPhotoLibraryUsageDescription: "미션 인증 사진 선택을 위해 갤러리를 사용합니다.",
        NSPhotoLibraryAddUsageDescription: "미션 인증 이미지 저장에 사용할 수 있습니다.",
      },
    },
    android: {
      adaptiveIcon: {
        backgroundColor: "#8B5CF6",
      },
    },
    web: {
      bundler: "metro",
    },
    plugins: ["expo-router", "expo-image-picker"],
    experiments: {
      typedRoutes: true,
    },
    extra: {
      router: {
        origin: false,
      },
    },
  },
};
