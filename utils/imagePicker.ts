import { Alert } from "react-native";
import * as ImagePicker from "expo-image-picker";

const pickerOptions: ImagePicker.ImagePickerOptions = {
  mediaTypes: ImagePicker.MediaTypeOptions.Images,
  quality: 0.8,
  allowsEditing: true,
  base64: false,
};

function toUri(result: ImagePicker.ImagePickerResult) {
  if (result.canceled || result.assets.length === 0) {
    return null;
  }

  return result.assets[0].uri;
}

async function openLibrary() {
  const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
  if (permission.status !== "granted") {
    Alert.alert("권한 필요", "갤러리 권한이 필요합니다.");
    return null;
  }

  const result = await ImagePicker.launchImageLibraryAsync(pickerOptions);
  return toUri(result);
}

async function openCamera() {
  const permission = await ImagePicker.requestCameraPermissionsAsync();

  if (permission.status !== "granted") {
    return new Promise((resolve) => {
      Alert.alert("카메라 권한 필요", "카메라 권한이 거부되어 갤러리로 대체합니다.", [
        { text: "취소", style: "cancel", onPress: () => resolve(null) },
        {
          text: "갤러리로 이동",
          onPress: async () => {
            const uri = await openLibrary();
            resolve(uri);
          },
        },
      ]);
    });
  }

  const result = await ImagePicker.launchCameraAsync(pickerOptions);
  return toUri(result);
}

type PickMode = "camera" | "library" | "auto";

export async function pickEvidenceImageByMode(mode: PickMode = "auto"): Promise<string | null> {
  if (mode === "camera") {
    return openCamera();
  }

  if (mode === "library") {
    return openLibrary();
  }

  return new Promise((resolve) => {
    const onChooseCamera = async () => {
      const uri = await openCamera();
      resolve(uri);
    };
    const onChooseLibrary = async () => {
      const uri = await openLibrary();
      resolve(uri);
    };

    Alert.alert("미션 인증 이미지", "사진 촬영 또는 갤러리에서 가져오세요.", [
      { text: "카메라", onPress: onChooseCamera },
      { text: "갤러리", onPress: onChooseLibrary },
      { text: "취소", style: "cancel", onPress: () => resolve(null) },
    ]);
  });
}

export async function pickEvidenceImage(): Promise<string | null> {
  const uri = await pickEvidenceImageByMode("auto");
  return uri;
}
