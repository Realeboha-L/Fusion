import React, {
    useState,
  } from "react";
  
  
  import {
    View,
    Text,
    StyleSheet,
  } from "react-native";
  
  
  import {
    router,
  } from "expo-router";
  
  
  import AppInput from "../common/AppInput";
  
  import AppButton from "../common/AppButton";
  
  
  import {
    register,
  } from "../../services/auth.service";
  
  
  import {
    Theme,
  } from "../../constants/theme";
  
  
  
  export default function RegisterForm() {
  
  
    const [username,setUsername] =
      useState("");
  
    const [email,setEmail] =
      useState("");
  
    const [phone,setPhone] =
      useState("");
  
    const [password,setPassword] =
      useState("");
  
  
  
    const [loading,setLoading] =
      useState(false);
  
  
    const [error,setError] =
      useState("");
  
  
  
    const handleRegister = async () => {
  
  
      setError("");
  
  
  
      if(
        !username ||
        !email ||
        !password
      ){
  
        setError(
          "Please fill all required fields"
        );
  
        return;
  
      }
  
  
  
      try {
  
  
        setLoading(true);
  
  
  
        await register({

            username,
          
            email,
          
            password,
          
            phone,
          
          });
  
  
  
        router.replace(
          "/auth/login"
        );
  
  
  
      }
      catch(error:any){
  
  
        setError(
  
          error?.response?.data?.error ||
  
          "Registration failed"
  
        );
  
  
      }
      finally{
  
        setLoading(false);
  
      }
  
  
    };
  
  
  
  
    return (
  
      <View>
  
  
        <Text style={styles.title}>
          Create Account
        </Text>
  
  
        <Text style={styles.subtitle}>
          Join Fusion Banking
        </Text>
  
  
  
        <AppInput
  
          label="Username"
  
          value={username}
  
          onChangeText={setUsername}
  
          placeholder="Enter username"
  
        />
  
  
  
        <AppInput
  
          label="Email"
  
          value={email}
  
          onChangeText={setEmail}
  
          placeholder="Enter email"
  
          keyboardType="email-address"
  
        />
  
  
  
        <AppInput
  
          label="Phone Number"
  
          value={phone}
  
          onChangeText={setPhone}
  
          placeholder="Enter phone number"
  
          keyboardType="numeric"
  
        />
  
  
  
        <AppInput
  
          label="Password"
  
          value={password}
  
          onChangeText={setPassword}
  
          placeholder="Create password"
  
          secureTextEntry
  
        />
  
  
  
        {
          error ?
          <Text style={styles.error}>
            {error}
          </Text>
          :
          null
        }
  
  
  
        <AppButton
  
          title="Create Account"
  
          loading={loading}
  
          onPress={handleRegister}
  
        />
  
  
      </View>
  
    );
  
  }
  
  
  
  const styles = StyleSheet.create({
  
  title:{
  
  fontSize:32,
  
  fontWeight:"700",
  
  color:Theme.colors.textPrimary,
  
  },
  
  
  subtitle:{
  
  marginBottom:30,
  
  color:Theme.colors.textSecondary,
  
  },
  
  
  error:{
  
  color:Theme.colors.error,
  
  marginBottom:15,
  
  }
  
  });