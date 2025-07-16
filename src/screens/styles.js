import { NativeModules, Platform, StyleSheet } from 'react-native'
import colors from '../utils/colors'
import { scale } from '../utils/scaling'
// import { colors, scale } from '../../utilities'
// import colors from '../../utilities/colors'
const { StatusBarManager } = NativeModules

const STATUSBAR_HEIGHT = Platform.OS === 'ios' ? 20 : 30

export default StyleSheet.create({
  header: {
    position: 'absolute',
    top: STATUSBAR_HEIGHT + 20,
    left: 20,
    backgroundColor: 'black',
    width: 30,
    height: 30,
    zIndex: 9999,
    elevation: 9999,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center'
  },
  rowDisplay: {
    display: 'flex',
    flexDirection: 'row'
  },
  accessoryContainer: {
    height: 100,
    paddingLeft: 20,
    display: 'flex',
    flexDirection: 'row'
  },
  accessoryImg: { height: 40, width: 40, borderRadius: 5 },
  accessoryIcon: {
    marginLeft: -10,
    marginTop: -10,
    position: 'relative',
    elevation: 999
  },
  sendIcon: { marginBottom: 7, marginRight: 10 },
  emptyChat: {
    marginTop: '160%',
    transform: [{ scaleY: -1 }],
    marginLeft: '17%'
  },
  bubbleRight: {
    backgroundColor: 'black',
    padding: 5,
    marginBottom: 5,
    borderTopLeftRadius: 15,
    borderTopRightRadius: 15,
    borderBottomLeftRadius: 15,
    borderBottomRightRadius: 0
  },
  bubbleLeftRider: {
    backgroundColor: colors.primary,
    padding: 5,
    borderTopLeftRadius: 15,
    borderTopRightRadius: 15,
    borderBottomLeftRadius: 0,
    borderBottomRightRadius: 15
  },
  bubbleLeftCustomer: {
    backgroundColor: colors.fire,
    padding: 5,
    borderTopLeftRadius: 15,
    borderTopRightRadius: 15,
    borderBottomLeftRadius: 0,
    borderBottomRightRadius: 15
  },
  barContainer: {
    backgroundColor: '#ffff',
    borderTopRightRadius: 30,
    borderTopLeftRadius: 30,
    marginTop: STATUSBAR_HEIGHT ,
  },
  roundedBar: {
    backgroundColor: '#E9E9E9',
    width: '100%',
    alignSelf: 'center',
    height: 80,
    borderRadius: 30,
    display: 'flex',
    flexDirection: 'row',
    alignItems: 'center'
  },
  iconContainer: {
    backgroundColor: '#6FCF97',
    width: 60,
    height: 60,
    borderRadius: 50,
    marginLeft: 10,
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center'
  },
  textContainer: {
    marginLeft: 15
  },
  dialogContainer: {
    alignItems: 'center',
    borderRadius: scale(20),
  }
})
