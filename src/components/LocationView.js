import React, { useState } from 'react';
import {
    View,
    Text,
    Modal,
    TouchableOpacity,
    // Clipboard,
    Platform,
    ToastAndroid,
    StyleSheet
} from 'react-native';
import Clipboard from '@react-native-clipboard/clipboard';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import Toast from 'react-native-toast-message';
import openlocationcode from '../utils/openlocationcode';

const LocationView = ({ modalVisible = false, setModalVisible = () => { }, orderData = {} }) => {
    // const [modalVisible, setModalVisible] = useState(false);
    const lat = 13.615922;
    const lng = 79.408046;

    const plusCode = openlocationcode.encode(lat, lng);

    let restaurantData = orderData?.restaurantId

    let deliveryAddress = orderData?.deliveryAddress

    let restaurantPlusCode = openlocationcode.encode(
        restaurantData?.location?.coordinates?.[1] ?? 0,
        restaurantData?.location?.coordinates?.[0] ?? 0
    )

    let deliveryPlusCode = openlocationcode.encode(
        deliveryAddress?.location?.lat ?? 0,
        deliveryAddress?.location?.lon ?? 0,
    )



    const restaurantInfo = {
        name: restaurantData?.restaurantName,
        location: restaurantData?.address,
        restaurantCopyText: restaurantPlusCode,
        customerAddress: orderData?.deliveryAddress?.deliveryAddress,
        customerCopyText: deliveryPlusCode,
        customerName: orderData?.user?.name,
        customerContact: orderData?.user?.contactNumber ?? orderData?.user?.phone,
        restaurantContact: restaurantData?.phoneNumber,
        customerName: orderData?.user?.name
    };

    const handleCopy = (text) => {
        Clipboard.setString(text);
        if (Platform.OS === 'android') {
            ToastAndroid.show('Copied to clipboard!', ToastAndroid.SHORT);
        } else {
            Toast.show({ type: 'success', text1: 'Copied!' });
        }
    };

    return (
        <View>
            <Modal
                visible={modalVisible}
                transparent
                animationType="slide"
                onRequestClose={() => setModalVisible(false)}
            >
                <View style={styles.modalBackground}>
                    <View style={styles.modalContainer}>
                        <Icon name="silverware-fork-knife" size={40} color="#333" />
                        <Text style={styles.title}>{restaurantInfo.name}</Text>
                        <Text style={styles.customerAddressTitle}>Restaurant Details:(Pick-up point) </Text>
                        <View style={styles.infoContainer}>
                            <Text style={styles.customerAddressTitle}>Restaurant Name:</Text>
                            <View style={styles.copyContainer}>
                                <Text style={styles.customerName}>{restaurantInfo?.name?.slice(0, 18)}...</Text>
                                <TouchableOpacity
                                    style={styles.copyButton}
                                    onPress={() => handleCopy(restaurantInfo.name)}
                                >
                                    <Text style={styles.copyButtonText}>Copy</Text>
                                </TouchableOpacity>
                            </View>
                        </View>
                        <View style={styles.infoContainer}>
                            <Text style={styles.customerAddressTitle}>Rest. Contact Number:</Text>
                            <View style={styles.copyContainer}>
                                <Text style={styles.customerName}>{restaurantInfo?.restaurantContact}</Text>
                                <TouchableOpacity
                                    style={styles.copyButton}
                                    onPress={() => handleCopy(restaurantInfo.restaurantContact)}
                                >
                                    <Text style={styles.copyButtonText}>Copy</Text>
                                </TouchableOpacity>
                            </View>
                        </View>
                        <View style={styles.infoContainer}>
                            <Text style={styles.customerAddressTitle}>Restaurant Address:</Text>
                            {/* <Text style={styles.customerAddress} numberOfLines={2}>{restaurantInfo.customerAddress}</Text> */}
                            <View style={styles.copyContainer}>
                                <Text style={styles.copyText}>{restaurantInfo.restaurantCopyText}</Text>
                                <TouchableOpacity
                                    style={styles.copyButton}
                                    onPress={() => handleCopy(restaurantInfo.restaurantCopyText)}
                                >
                                    <Text style={styles.copyButtonText}>Copy</Text>
                                </TouchableOpacity>
                            </View>
                            {/* create a copy button for customer contact number and display contacy number too in a row */}


                        </View>
                        <View style={{ height: 1, width: '100%', borderRadius: 1, borderWidth: 1, borderColor: 'red', borderStyle: 'dashed', zIndex: 0, }}>
                            <View style={{ position: 'absolute', left: 0, bottom: 0, width: '100%', height: 1, backgroundColor: 'white', zIndex: 1 }} />
                        </View>
                        <Text style={styles.customerAddressTitle}>Customer Details:(Drop point) </Text>
                        <View style={styles.infoContainer}>
                            <Text style={styles.customerAddressTitle}>Customer Name:</Text>
                            <View style={styles.copyContainer}>
                                <Text style={styles.customerName}>{restaurantInfo?.customerName?.slice(0, 18)}...</Text>
                                <TouchableOpacity
                                    style={styles.copyButton}
                                    onPress={() => handleCopy(restaurantInfo.customerName)}
                                >
                                    <Text style={styles.copyButtonText}>Copy</Text>
                                </TouchableOpacity>
                            </View>
                        </View>
                        <View style={styles.infoContainer}>
                            <Text style={styles.customerAddressTitle}>Contact Number:</Text>
                            <View style={styles.copyContainer}>
                                <Text style={styles.customerName}>{restaurantInfo?.customerContact}</Text>
                                <TouchableOpacity
                                    style={styles.copyButton}
                                    onPress={() => handleCopy(restaurantInfo.customerContact)}
                                >
                                    <Text style={styles.copyButtonText}>Copy</Text>
                                </TouchableOpacity>
                            </View>
                        </View>
                        <View style={styles.infoContainer}>
                            <Text style={styles.customerAddressTitle}>Customer Address:</Text>
                            {/* <Text style={styles.customerAddress} numberOfLines={2}>{restaurantInfo.customerAddress}</Text> */}
                            <View style={styles.copyContainer}>
                                <Text style={styles.copyText}>{restaurantInfo.customerCopyText}</Text>
                                <TouchableOpacity
                                    style={styles.copyButton}
                                    onPress={() => handleCopy(restaurantInfo.customerCopyText)}
                                >
                                    <Text style={styles.copyButtonText}>Copy</Text>
                                </TouchableOpacity>
                            </View>
                            {/* create a copy button for customer contact number and display contacy number too in a row */}


                        </View>

                        <TouchableOpacity
                            style={styles.closeButton}
                            onPress={() => setModalVisible(false)}
                        >
                            <Text style={styles.buttonText}>Close</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </Modal>

            <Toast />
        </View>
    )
}

export default LocationView
const styles = StyleSheet.create({
    container: {
        flex: 1,
        justifyContent: 'center',
        padding: 16,
    },
    openButton: {
        backgroundColor: '#4CAF50',
        padding: 12,
        borderRadius: 8,
        alignItems: 'center',
    },
    buttonText: {
        color: '#fff',
        fontSize: 16,
    },
    modalBackground: {
        flex: 1,
        justifyContent: 'center',
        backgroundColor: '#00000099',
        padding: 20,
    },
    modalContainer: {
        backgroundColor: '#fff',
        borderRadius: 12,
        padding: 20,
        alignItems: 'center',
    },
    title: {
        fontSize: 22,
        fontWeight: 'bold',
        marginTop: 10,
    },
    subtitle: {
        fontSize: 16,
        color: '#555',
        marginBottom: 20,
        textAlign: 'center',
    },
    copyContainer: {
        backgroundColor: '#f1f1f1',
        padding: 12,
        borderRadius: 8,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        justifyContent: 'space-between',
        marginBottom: 16,
        // width: '100%',
    },
    copyText: {
        fontSize: 14,
        marginBottom: 8,
    },
    copyButton: {
        alignSelf: 'flex-end',
        backgroundColor: '#2196F3',
        paddingVertical: 6,
        paddingHorizontal: 12,
        borderRadius: 6,
    },
    copyButtonText: {
        color: '#fff',
        fontSize: 14,
    },
    customerAddressTitle: {
        fontWeight: 'bold',
        marginBottom: 4,
        marginTop: 20,
    },
    customerAddress: {
        fontSize: 14,
        color: '#444',
        textAlign: 'center',
        marginBottom: 20,
    },
    closeButton: {
        marginTop: 20,
        backgroundColor: '#f44336',
        padding: 10,
        borderRadius: 6,
    },
    infoContainer: { flexDirection: 'row', gap: 10, alignItems: 'center', justifyContent: 'space-between', width: '100%' }
});