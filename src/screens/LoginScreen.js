import React, { useState, useContext } from 'react';
import { View, StyleSheet } from 'react-native';
import { Title } from 'react-native-paper';
import FormInput from '../components/FormInput';
import FormButton from '../components/FormButton';
import { AuthContext } from '../Context/AuthProvider';
import { toast } from '../utils/utilities';
import { useAuthApi } from '../Api/useAuthApi';

export default function LoginScreen({ navigation }) {
  const [phoneNumber, setPhoneNumber] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const {login} = useAuthApi()

  const handleLogin = async () => {
   if(!phoneNumber || !password){
     toast('Please enter phone number and password', 'error')
     return
   }
   setLoading(true);
    try {
      const resp =await login(phoneNumber, password)
      
    } catch (e) {
      console.log(e);
    }
    setLoading(false);
  };

  return (
    <View style={styles.container}>
      <Title style={styles.titleText}>Welcome to FudEaze support</Title>
      <FormInput
        labelName='Phone Number'
        value={phoneNumber}
        autoCapitalize='none'
        onChangeText={userEmail => setPhoneNumber(userEmail)}
      />
      <FormInput
        labelName='Password'
        value={password}
        secureTextEntry={true}
        onChangeText={userPassword => setPassword(userPassword)}
      />
      <FormButton
        title='Login'
        modeValue='contained'
        disabled={phoneNumber.length > 0 && password.length > 0 ? false : true}
        labelStyle={[styles.loginButtonLabel, {opacity: phoneNumber.length > 0 && password.length > 0 ? 1 : 0.5}]}
        onPress={handleLogin}
      />
      <FormButton
        title='New user? Join here'
        modeValue='text'
        uppercase={false}
        labelStyle={styles.navButtonText}
        onPress={() => navigation.navigate('Signup')}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#f5f5f5',
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center'
  },
  titleText: {
    fontSize: 24,
    marginBottom: 10
  },
  loginButtonLabel: {
    fontSize: 22
  },
  navButtonText: {
    fontSize: 16
  }
});
