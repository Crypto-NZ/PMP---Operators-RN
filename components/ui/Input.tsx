import { TextInput, View, Text } from 'react-native';
import { forwardRef } from 'react';

interface InputProps extends React.ComponentProps<typeof TextInput> {
  label?: string;
  error?: string;
}

export const Input = forwardRef<TextInput, InputProps>(
  ({ label, error, className, ...props }, ref) => {
    return (
      <View className="mb-4 w-full">
        {label && <Text className="mb-2 text-gray-700 font-medium">{label}</Text>}
        <TextInput
          ref={ref}
          className={`w-full p-4 border rounded-xl bg-gray-50 text-gray-900 ${
            error ? 'border-red-500' : 'border-gray-300'
          } ${className}`}
          placeholderTextColor="#9ca3af"
          {...props}
        />
        {error && <Text className="mt-1 text-red-500 text-sm">{error}</Text>}
      </View>
    );
  }
);
