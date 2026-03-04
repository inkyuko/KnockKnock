import { ReactNode, useEffect, useRef } from "react";
import { Animated, Modal, Pressable, StyleSheet, Text, View } from "react-native";
import { PanGestureHandler, State } from "react-native-gesture-handler";

interface BottomSheetModalProps {
  visible: boolean;
  title: string;
  onClose: () => void;
  children: ReactNode;
}

const OPEN_OFFSET = 360;
const CLOSE_OFFSET = 460;
const CLOSE_THRESHOLD = 110;
const BACKDROP_MAX_OPACITY = 0.35;
const DRAG_FADE_RANGE = 420;

export function BottomSheetModal({ visible, title, onClose, children }: BottomSheetModalProps) {
  const translateY = useRef(new Animated.Value(OPEN_OFFSET)).current;
  const backdropOpacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (!visible) {
      return;
    }

    translateY.setValue(OPEN_OFFSET);
    backdropOpacity.setValue(0);
    Animated.parallel([
      Animated.timing(translateY, {
        toValue: 0,
        duration: 220,
        useNativeDriver: true,
      }),
      Animated.timing(backdropOpacity, {
        toValue: BACKDROP_MAX_OPACITY,
        duration: 180,
        useNativeDriver: true,
      }),
    ]).start();
  }, [translateY, visible]);

  const closeWithAnimation = () => {
    Animated.parallel([
      Animated.timing(translateY, {
        toValue: CLOSE_OFFSET,
        duration: 180,
        useNativeDriver: true,
      }),
      Animated.timing(backdropOpacity, {
        toValue: 0,
        duration: 140,
        useNativeDriver: true,
      }),
    ]).start(() => {
      translateY.setValue(OPEN_OFFSET);
      backdropOpacity.setValue(0);
      onClose();
    });
  };

  const setDragState = (dy: number) => {
    const clampedDy = Math.max(0, dy);
    const nextOpacity = Math.max(0, BACKDROP_MAX_OPACITY * (1 - clampedDy / DRAG_FADE_RANGE));
    translateY.setValue(clampedDy);
    backdropOpacity.setValue(nextOpacity);
  };

  const restoreOpenState = () => {
    Animated.parallel([
      Animated.spring(translateY, {
        toValue: 0,
        useNativeDriver: true,
        bounciness: 0,
      }),
      Animated.timing(backdropOpacity, {
        toValue: BACKDROP_MAX_OPACITY,
        duration: 120,
        useNativeDriver: true,
      }),
    ]).start();
  };

  const handleGestureEvent = (event: any) => {
    const translationY = Number(event?.nativeEvent?.translationY ?? 0);
    setDragState(translationY);
  };

  const handleGestureStateChange = (event: any) => {
    const { oldState, translationY, velocityY } = event.nativeEvent;

    if (oldState !== State.ACTIVE) {
      return;
    }

    if (translationY > CLOSE_THRESHOLD || velocityY > 900) {
      closeWithAnimation();
      return;
    }

    restoreOpenState();
  };

  return (
    <Modal visible={visible} transparent animationType="none" onRequestClose={closeWithAnimation}>
      <View className="flex-1 justify-end">
        <Animated.View
          pointerEvents={visible ? "auto" : "none"}
          style={[StyleSheet.absoluteFillObject, { backgroundColor: "#000000", opacity: backdropOpacity }]}
        >
          <Pressable style={StyleSheet.absoluteFillObject} onPress={closeWithAnimation} />
        </Animated.View>
        <PanGestureHandler
          enabled={visible}
          activeOffsetY={6}
          failOffsetX={[-24, 24]}
          onGestureEvent={handleGestureEvent}
          onHandlerStateChange={handleGestureStateChange}
        >
          <Animated.View style={{ transform: [{ translateY }] }} className="bg-knockBackground rounded-t-3xl">
            <View collapsable={false} className="px-4 pt-4 pb-6">
              <View className="items-center mb-3">
                <View className="h-1.5 w-12 rounded-full bg-violet-200" />
              </View>
              <View className="flex-row items-center justify-between mb-3">
                <Text className="knock-title">{title}</Text>
                <Pressable onPress={closeWithAnimation}>
                  <Text className="text-violet-700 font-bold">닫기</Text>
                </Pressable>
              </View>
              {children}
            </View>
          </Animated.View>
        </PanGestureHandler>
      </View>
    </Modal>
  );
}
