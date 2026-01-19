import { View, Text, Alert } from 'react-native';
import { useState } from 'react';
import { AuthActions } from '@/lib/auth';
import { router } from 'expo-router';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';

export default function LoginScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const { login, createSession, storeToken } = AuthActions();

  const handleLogin = async () => {
    setLoading(true);
    try {
      const response: any = await login(email, password).json();
      if (response && response.access) {
        await storeToken(response.access, 'access');
        await storeToken(response.refresh, 'refresh');
        
        // Create session to get user info/admin details
        await createSession(response.access);
        
        router.replace('/(tabs)');
      }
    } catch (error) {
        console.error(error);
      Alert.alert('Login Failed', 'Please check your credentials');
    } finally {
        setLoading(false);
    }
  };

  return (
    <View className="flex-1 justify-center p-6 bg-white" style={{ backgroundColor: '#ffffff' }}>
      <View className="items-center mb-8">
        <Text className="text-3xl font-bold text-gray-900" style={{ color: '#000000' }}>Operator Login</Text>
        <Text className="text-gray-500 mt-2">Sign in to manage your jobs</Text>
      </View>
      
      <Input
        label="Email"
        placeholder="Enter your email"
        value={email}
        onChangeText={setEmail}
        autoCapitalize="none"
        keyboardType="email-address"
      />
      
      <Input
        label="Password"
        placeholder="Enter your password"
        value={password}
        onChangeText={setPassword}
        secureTextEntry
      />
      
      <Button 
        title="Sign In" 
        onPress={handleLogin} 
        loading={loading}
        className="mt-4"
      />
    </View>
  );
}
