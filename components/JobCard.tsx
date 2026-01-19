import { View, Text, TouchableOpacity } from 'react-native';
import { Card } from './ui/Card';
import { router } from 'expo-router';
import { FontAwesome, Ionicons } from '@expo/vector-icons';
import { format } from 'date-fns';

export interface Job {
  id: string;
  number: string;
  customer__user__first_name: string;
  customer__user__last_name: string;
  address: string;
  status: string;
  scheduled_date: string;
  description: string;
  operator_name?: string;
}

interface JobCardProps {
  job: Job;
}

export const JobCard = ({ job }: JobCardProps) => {
  const getStatusColor = (status: string) => {
    switch ((status || "").toLowerCase()) {
      case 'published': return 'bg-yellow-100 text-yellow-800';
      case 'in_progress': return 'bg-blue-100 text-blue-800';
      case 'completed': return 'bg-green-100 text-green-800';
      case 'cancelled': return 'bg-red-100 text-red-800';
      default: return 'bg-slate-100 text-slate-800';
    }
  };

  const statusStyle = getStatusColor(job.status);
  // Split bg and text for native implementation
  const [bgClass, textClass] = statusStyle.split(' ');

  return (
    <TouchableOpacity onPress={() => router.push(`/job/${job.id}`)} activeOpacity={0.9}>
      <View className="mb-4 mx-4 bg-white rounded-[24px] p-5 shadow-sm border border-slate-100 relative overflow-hidden">
        {/* Status Strip */}
        <View className={`absolute left-0 top-0 bottom-0 w-1.5 ${bgClass.replace('bg-', 'bg-').replace('-100', '-500')}`} />
        
        <View className="flex-row justify-between items-start mb-4 pl-2">
          <View>
             <Text className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Job #{job.number || "---"}</Text>
             <Text className="text-xl font-black text-slate-800 tracking-tight">{`${job.customer__user__first_name} ${job.customer__user__last_name}` || "Guest"}</Text>
          </View>
          <View className={`px-3 py-1 rounded-full ${bgClass}`}>
            <Text className={`text-[10px] font-bold uppercase tracking-wide ${textClass}`}>
              {(job.status || "").replace('_', ' ')}
            </Text>
          </View>
        </View>

        <View className="space-y-3 pl-2">
            <View className="flex-row items-center">
                <View className="w-8 h-8 rounded-full bg-slate-50 items-center justify-center mr-3">
                    <Ionicons name="location-outline" size={16} color="#64748b" />
                </View>
                <Text className="text-sm text-slate-600 flex-1 font-medium leading-5" numberOfLines={1}>{job.address}</Text>
            </View>
            <View className="flex-row items-center">
                <View className="w-8 h-8 rounded-full bg-slate-50 items-center justify-center mr-3">
                    <Ionicons name="calendar-outline" size={16} color="#64748b" />
                </View>
                <Text className="text-sm text-slate-600 font-medium">
                    {(() => {
                        try {
                            return job.scheduled_date ? format(new Date(job.scheduled_date), 'EEE, MMM d • h:mm a') : 'Date N/A';
                        } catch (e) {
                            return 'Invalid Date';
                        }
                    })()}
                </Text>
            </View>
        </View>
        
        {job.description ? (
             <View className="mt-4 pt-3 border-t border-slate-50 pl-2">
                <Text className="text-xs text-slate-400 font-medium leading-5" numberOfLines={2}>
                    {job.description}
                </Text>
             </View>
        ) : null}
      </View>
    </TouchableOpacity>
  );
};
