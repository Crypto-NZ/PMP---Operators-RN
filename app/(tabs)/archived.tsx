import { View } from 'react-native';
import { JobList } from '@/components/JobList';

export default function TabTwoScreen() {
  return (
    <View className="flex-1 bg-gray-50">
      <JobList showArchived={true} />
    </View>
  );
}
