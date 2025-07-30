import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  Button,
  Modal,
  StyleSheet,
  ActivityIndicator,
  TouchableOpacity,
} from 'react-native';

const OTPModal = ({modalVisible = false, setModalVisible = () => {}, saveOtp = () => {}, loading= false}) => {
//   const [modalVisible, setModalVisible] = useState(false);
  const [otp, setOtp] = useState('');
  const [deliveryCharge, setDeliveryCharge] = useState('');
//   const [loading, setLoading] = useState(false);

  const handleSave = () => {
    if (otp.length !== 4) {
      alert('OTP must be 4 digits');
      return;
    }
    // setLoading(true);

    saveOtp(otp,deliveryCharge);



    // // Simulate saving with timeout
    // setTimeout(() => {
    //   setLoading(false);
    //   setModalVisible(false);
    //   setOtp('');
    //   alert('OTP Saved!');
    // }, 2000);
  };

  const handleOtpChange = (text) => {
    // Allow only numbers and max 4 digits
    const cleaned = text.replace(/[^0-9]/g, '').slice(0, 4);
    setOtp(cleaned);
  };

  const handleDeliveryChange = (text) => {
    setDeliveryCharge(text);
  };

  return (

      <Modal
        visible={modalVisible}
        animationType="slide"
        transparent
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalBackground}>
          <View style={styles.modalContent}>
            <Text style={styles.title}>Add New 4-digit OTP</Text>
            <TextInput
              style={styles.input}
              keyboardType="numeric"
              maxLength={4}
              value={otp}
              onChangeText={handleOtpChange}
            //   placeholder="1234"
            />
            <Text style={styles.title}>Enter Delivery charge{'\n'}(add paise too)</Text>
            <TextInput
              style={styles.input}
              keyboardType="numeric"
              // maxLength={4}
              value={deliveryCharge}
              onChangeText={handleDeliveryChange}
            //   placeholder="1234"
            />

            {loading ? (
              <ActivityIndicator size="large" color="#0000ff" />
            ) : (
              <TouchableOpacity style={styles.saveButton} onPress={handleSave}>
                {loading ? (
                  <ActivityIndicator size="small" color="#ffffff" />
                ) : (
                  <Text style={styles.saveButtonText}>Save</Text>
                )
                }

              </TouchableOpacity>
            )}

            {!loading && (
              <TouchableOpacity onPress={() => setModalVisible(false)}>
                <Text style={styles.cancelText}>Cancel</Text>
              </TouchableOpacity>
            )}
          </View>
        </View>
      </Modal>
  );
};

export default OTPModal;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    padding: 20,
  },
  modalBackground: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    width: '80%',
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 20,
    alignItems: 'center',
  },
  title: {
    fontSize: 18,
    marginBottom: 15,
    textAlign: 'center',
  },
  input: {
    width: '60%',
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 6,
    padding: 10,
    fontSize: 18,
    textAlign: 'center',
    marginBottom: 20,
  },
  saveButton: {
    backgroundColor: '#007bff',
    paddingVertical: 10,
    paddingHorizontal: 30,
    borderRadius: 6,
    marginBottom: 10,
  },
  saveButtonText: {
    color: 'white',
    fontSize: 16,
  },
  cancelText: {
    color: '#888',
    marginTop: 10,
  },
});
