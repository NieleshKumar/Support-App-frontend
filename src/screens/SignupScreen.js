import React, { useState, useContext } from 'react';
import { View, StyleSheet, ActivityIndicator } from 'react-native';
import { Title, IconButton, Text } from 'react-native-paper';
import FormInput from '../components/FormInput';
import FormButton from '../components/FormButton';
import { AuthContext } from '../Context/AuthProvider';
import { toast } from '../utils/utilities';
import { useAuthApi } from '../Api/useAuthApi';
import DropDownPicker from 'react-native-dropdown-picker';
import { availableLanguages, languageMapping } from '../utils/constants';
import { scale } from '../utils/scaling';

export default function SignupScreen({ navigation }) {
  const [phoneNumber, setPhoneNumber] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);
  const [value, setValue] = useState(null);
  const [languages, setLanguages] = useState(availableLanguages);

  const { register } = useAuthApi()


  const handleRegister = async () => {
    if(!phoneNumber || !password){
      toast('Please enter phone number and password', 'error')
      return
    }
    if(!value){
      toast('Please select at least one language', 'error')
      return
    }
    setLoading(true);
    const res = await register(phoneNumber, password);
    if(res){
      toast('Registered Successfully', 'success')
      navigation.goBack();
    }else{
      toast('Registration Failed', 'error')
    }
    setLoading(false);
  };

  return (
    <View style={styles.container}>
      <Title style={styles.titleText}>Register to chat</Title>
      <FormInput
        labelName='Phone Number'
        value={phoneNumber}
        autoCapitalize='none'
        onChangeText={phoneNumber => setPhoneNumber(phoneNumber)}
      />
      <FormInput
        labelName='Password'
        value={password}
        secureTextEntry={true}
        onChangeText={userPassword => setPassword(userPassword)}
      />
      <View style={{marginVertical: scale(10), maxWidth: '70%'}}>
        <Text style={{marginBottom: scale(10)}}>Select Languages known</Text>
       <DropDownPicker
        open={open}
        value={value}
        items={languages}
        setOpen={setOpen}
        setValue={setValue}
        setItems={setLanguages}
        multiple={true}
        placeholder='Select Languages'
        translation={{
          SELECTED_ITEMS_COUNT_TEXT: `${value?.map(lang => languageMapping[lang])?.join(', ')}`,
        }}
        closeOnBackPressed={true}
        closeAfterSelecting={true}
        showBadgeDot={true}
      />
      </View>
      <FormButton
        title={loading ? <ActivityIndicator size='large' color='white' /> : 'Signup'}
        modeValue='contained'
        labelStyle={styles.loginButtonLabel}
        onPress={handleRegister}
      />
      <IconButton
        icon='keyboard-backspace'
        size={30}
        style={styles.navButton}
        color='#6646ee'
        onPress={() => navigation.goBack()}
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
    fontSize: 18
  },
  navButton: {
    marginTop: 10
  }
});
