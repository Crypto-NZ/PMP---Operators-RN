import { View } from 'react-native';

export const Card = ({ children, className, ...props }: React.ComponentProps<typeof View>) => {
  return (
    <View 
      className={`bg-white rounded-xl shadow-sm border border-gray-100 p-4 ${className}`}
      {...props}
    >
      {children}
    </View>
  );
};
