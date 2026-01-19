import React, { useState, useEffect, useRef, forwardRef, useImperativeHandle } from 'react';
import { View, Text, Pressable, AppState } from 'react-native';
import * as SecureStore from 'expo-secure-store';
import { Button } from './ui/Button';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';

interface TimerJobProps {
  jobId: string;
  startJob: boolean; // Controls strict visibility of start button vs stop button
  onStart?: () => void;
  onStop: (elapsedTime: number) => void;
  themeColor?: string;
}

export interface TimerJobHandle {
    start: (options?: { skipCallback?: boolean }) => Promise<void>;
    stop: () => Promise<void>;
}

export const TimerJob = forwardRef<TimerJobHandle, TimerJobProps>(({ jobId, startJob, onStart, onStop, themeColor }, ref) => {
  const [timer, setTimer] = useState(0); // in ms
  const [isRunning, setIsRunning] = useState(false);
  const intervalRef = useRef<number | null>(null);
  const STORAGE_KEY = `timerJobStartTime${jobId}`;

  const formatTime = (time: number) => {
    const ms = Math.floor((time % 1000) / 10);
    const sec = Math.floor((time / 1000) % 60);
    const min = Math.floor((time / 1000 / 60) % 60);
    const hrs = Math.floor((time / 1000 / 60 / 60) % 24);

    return `${hrs.toString().padStart(2, "0")}:${min
      .toString()
      .padStart(2, "0")}:${sec.toString().padStart(2, "0")}`;
  };

  const startInterval = (startTime: number) => {
    if (intervalRef.current) clearInterval(intervalRef.current);
    intervalRef.current = setInterval(() => {
      setTimer(Date.now() - startTime);
    }, 100); // 100ms update is enough for UI
  };

  const handleStart = async (options?: { skipCallback?: boolean }) => {
    try {
      if (!isRunning) {
        let startTime = Date.now();
        const existingStart = await SecureStore.getItemAsync(STORAGE_KEY);
        
        if (existingStart) {
          startTime = parseInt(existingStart);
        } else {
          await SecureStore.setItemAsync(STORAGE_KEY, startTime.toString());
        }

        setIsRunning(true);
        if (onStart && !options?.skipCallback) onStart();
        startInterval(startTime);
      }
    } catch (e) {
      console.error("Timer start error", e);
    }
  };

  const handleStop = async () => {
    try {
      if (intervalRef.current) clearInterval(intervalRef.current);
      const elapsedTime = timer;
      await SecureStore.deleteItemAsync(STORAGE_KEY);
      
      setIsRunning(false);
      setTimer(0);
      onStop(elapsedTime);
    } catch (e) {
      console.error("Timer stop error", e);
    }
  };

  useImperativeHandle(ref, () => ({
      start: handleStart,
      stop: handleStop
  }));

  // Check state on mount
  useEffect(() => {
    const checkTimer = async () => {
      const startTime = await SecureStore.getItemAsync(STORAGE_KEY);
      if (startTime) {
        const parsed = parseInt(startTime);
        setIsRunning(true);
        setTimer(Date.now() - parsed);
        startInterval(parsed);
      }
    };
    checkTimer();

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, []);

  // Handle app background/foreground state
  useEffect(() => {
    const subscription = AppState.addEventListener('change', async (nextAppState) => {
      if (nextAppState === 'active' && isRunning) {
        // Re-sync timer when coming back to foreground
        const startTime = await SecureStore.getItemAsync(STORAGE_KEY);
        if (startTime) {
           const parsed = parseInt(startTime);
           setTimer(Date.now() - parsed);
        }
      }
    });

    return () => {
      subscription.remove();
    };
  }, [isRunning]);

  return (
    <View className="bg-white rounded-[28px] p-6 shadow-sm border border-slate-100">
      
      {/* Header */}
      <View className="flex-row justify-between items-center mb-6">
        <View className="flex-row items-center">
            <View className="bg-indigo-50 p-2 rounded-xl mr-3">
                 <Ionicons name="timer" size={20} color={themeColor || "#4F46E5"} />
            </View>
            <View>
                <Text className="text-slate-900 font-bold text-lg">Time Tracker</Text>
                <Text className="text-slate-400 text-xs font-semibold uppercase tracking-wider">{isRunning ? "Recording Time" : "Ready to Start"}</Text>
            </View>
        </View>
        {isRunning && (
            <View className="flex-row items-center bg-green-50 px-3 py-1 rounded-full border border-green-100">
                <View className="w-2 h-2 rounded-full bg-green-500 mr-2" />
                <Text className="text-green-700 text-xs font-bold">LIVE</Text>
            </View>
        )}
      </View>

      {/* Digital Clock Display */}
      <View className="bg-slate-900 px-8 py-8 rounded-[24px] mb-6 relative overflow-hidden">
        <LinearGradient 
            colors={['rgba(255,255,255,0.05)', 'transparent']} 
            style={{ position: 'absolute', top: 0, left: 0, right: 0, height: '50%' }}
        />
        <Text className="text-5xl font-black text-white tracking-widest font-mono text-center shadow-lg shadow-black/50">
           {formatTime(timer)}
        </Text>
      </View>
      
      {/* Controls */}
      {!isRunning && !startJob ? (
         <Pressable 
            onPress={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
                handleStart();
            }}
            style={{ 
                width: '100%', 
                paddingVertical: 16, 
                borderRadius: 20, 
                flexDirection: 'row', 
                alignItems: 'center', 
                justifyContent: 'center', 
                shadowColor: '#6366f1', 
                shadowOffset: { width: 0, height: 10 }, 
                shadowOpacity: 0.3, 
                shadowRadius: 10,
                backgroundColor: themeColor || '#4F46E5'
            }}
         >
             <Ionicons name="play" size={24} color="white" style={{ marginRight: 8 }} />
             <Text className="text-white font-bold text-lg ml-2">Start Timer</Text>
         </Pressable>
      ) : (
         <Pressable 
            onPress={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
                handleStop();
            }}
            style={({ pressed }) => ({
                width: '100%',
                paddingVertical: 18, 
                borderRadius: 20, 
                flexDirection: 'row', 
                alignItems: 'center', 
                justifyContent: 'center', 
                backgroundColor: pressed ? '#fee2e2' : '#fff1f2',
                borderColor: '#fda4af',
                borderWidth: 1,
                shadowColor: '#f43f5e', 
                shadowOffset: { width: 0, height: 4 }, 
                shadowOpacity: 0.15, 
                shadowRadius: 8,
                elevation: 3
            })}
         >
             <Ionicons name="stop" size={24} color="#e11d48" style={{ marginRight: 10 }} />
             <Text style={{ color: '#e11d48', fontWeight: '800', fontSize: 18 }}>Stop Timer</Text>
         </Pressable>
      )}
    </View>
  );
});
