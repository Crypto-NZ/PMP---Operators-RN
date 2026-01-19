import { TouchableOpacity, Text, ActivityIndicator } from 'react-native';
import { forwardRef } from 'react';

interface ButtonProps extends React.ComponentProps<typeof TouchableOpacity> {
  title: string;
  variant?: 'primary' | 'secondary' | 'danger' | 'outline';
  loading?: boolean;
  textClassName?: string;
}

export const Button = forwardRef<React.ElementRef<typeof TouchableOpacity>, ButtonProps>(
  ({ title, variant = 'primary', loading, className, textClassName, ...props }, ref) => {
    const baseStyles = "p-4 rounded-xl items-center flex-row justify-center";
    
    const variants = {
      primary: "bg-blue-600",
      secondary: "bg-gray-200", 
      danger: "bg-red-500",
      outline: "bg-transparent border border-gray-300"
    };

    const textStyles = {
        primary: "text-white font-bold text-lg",
        secondary: "text-gray-800 font-bold text-lg",
        danger: "text-white font-bold text-lg",
        outline: "text-gray-700 font-bold text-lg"
    }

    return (
      <TouchableOpacity
        ref={ref}
        className={`${baseStyles} ${variants[variant]} ${className} ${props.disabled ? 'opacity-50' : ''}`}
        disabled={loading || props.disabled}
        {...props}
      >
        {loading ? <ActivityIndicator color={variant === 'secondary' ? 'black' : 'white'} /> : 
        <Text className={`${textStyles[variant]} ${textClassName || ''}`}>{title}</Text>}
      </TouchableOpacity>
    );
  }
);
