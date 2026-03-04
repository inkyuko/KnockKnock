import React from "react";
import { Pressable, PressableProps, Text, ViewStyle } from "react-native";

type Variant = "primary" | "ghost" | "accent" | "danger";

interface AppButtonProps extends PressableProps {
  title: string;
  variant?: Variant;
  disabled?: boolean;
}

const variantClass: Record<Variant, string> = {
  primary: "bg-knockPrimary",
  accent: "bg-knockAccent",
  ghost: "bg-white border border-violet-200",
  danger: "bg-rose-500",
};

const variantTextClass: Record<Variant, string> = {
  primary: "text-white",
  accent: "text-slate-900",
  ghost: "text-violet-700",
  danger: "text-white",
};

export function AppButton({ title, variant = "primary", disabled, style, ...props }: AppButtonProps) {
  const pressedClass = "active:opacity-90";

  return (
    <Pressable
      {...props}
      disabled={disabled}
      className={`rounded-full px-4 py-3 items-center justify-center ${variantClass[variant]} ${disabled ? "opacity-50" : pressedClass}`}
      style={style}
    >
      <Text className={`font-bold text-base ${variantTextClass[variant]}`}>{title}</Text>
    </Pressable>
  );
}

interface RoundActionButtonProps extends AppButtonProps {
  icon?: React.ReactNode;
}

export function RoundActionButton({ title, icon, style, ...props }: RoundActionButtonProps) {
  return (
    <Pressable
      {...props}
      className="rounded-full bg-white h-10 w-10 items-center justify-center border border-violet-200"
      style={style as ViewStyle}
    >
      {icon}
      <Text className="text-xs text-violet-700">{title}</Text>
    </Pressable>
  );
}
