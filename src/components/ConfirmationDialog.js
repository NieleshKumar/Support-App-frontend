import { Text } from "react-native";
import { Modal, StyleSheet, TouchableOpacity, View } from "react-native";
import { Button } from "react-native-elements";
import colors from "../utils/colors";

// Custom Dialog component with dynamic text, icon and callback handling
const ConfirmationDialog = ({ visible, text, icon, onClose }) => {
  return (
    <Modal
      transparent={true}
      visible={visible}
      animationType="fade"
      onRequestClose={() => onClose(false)}
    >
      <View style={styles.centeredView}>
        <View style={styles.modalView}>
          {icon && (
            <View style={styles.iconContainer}>
              {icon}
            </View>
          )}
          <Text style={styles.modalText}>{text}</Text>
          <View style={styles.buttonContainer}>
          <Button
                    title={"No"}
                    // icon={<Icon name='cancel' color={'red'} />}
                    iconRight
                    buttonStyle={{
                      borderColor: colors.primary,
                      borderWidth: 1.5,
                      borderRadius: 10,
                      // padding: 15,
                      // marginTop: scale(10),
                      // width: '90%',
                    }}
                    type="outline"
                    titleStyle={{
                      color: colors.primary,
                      fontWeight: '500'
                    }}
                    containerStyle={{
                      width: '30%',
                    }}
                    onPress={() => onClose(false)}
                  />
           <Button
                    title={"Yes"}
                    // icon={<Icon name='cancel' color={'red'} />}
                    iconRight
                    buttonStyle={{
                      // borderColor: colors.orderUncomplete,
                      // borderWidth: 1.5,
                      borderRadius: 10,
                      backgroundColor: colors.primary,
                      // padding: 15,
                      // marginTop: scale(10),
                      // width: '90%',
                    }}
                    type="outline"
                    titleStyle={{
                      color: colors.white,
                      fontWeight: '500'
                    }}
                    containerStyle={{
                      width: '30%',
                    
                    }}
                    onPress={() => onClose(true)}
                  />
          </View>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  centeredView: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.5)'
  },
  modalView: {
    backgroundColor: 'white',
    borderRadius: 10,
    padding: 20,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2
    },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
    width: '80%'
  },
  iconContainer: {
    marginBottom: 15
  },
  modalText: {
    marginBottom: 15,
    textAlign: 'center',
    fontSize: 16
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-evenly',
    width: '100%'
  },
  button: {
    borderRadius: 5,
    padding: 10,
    elevation: 2,
    minWidth: '40%'
  },
  okButton: {
    backgroundColor: '#007AFF'
  },
  cancelButton: {
    backgroundColor: 'white',
    borderWidth: 1,
    borderColor: '#ddd'
  },
  okButtonText: {
    color: 'white',
    fontWeight: 'bold',
    textAlign: 'center'
  },
  cancelButtonText: {
    color: '#000',
    textAlign: 'center'
  }
});

export default ConfirmationDialog;