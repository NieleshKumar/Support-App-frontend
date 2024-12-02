import React, { useState, useEffect } from 'react';
import { View, StyleSheet, FlatList, TouchableOpacity } from 'react-native';
import { List, Divider, Searchbar } from 'react-native-paper';
import Loading from '../components/Loading';
import useStatsBar from '../utils/useStatusBar';
import { EFFECTS, sampleThreads } from '../utils/constants';

export default function HomeScreen({ navigation }) {
  useStatsBar('light-content');

  const [threads, setThreads] = useState(sampleThreads);
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = React.useState('');
  /**
   * Fetch threads from Firestore
   */
  // useEffect(() => {
  //   const unsubscribe = firestore()
  //     .collection('THREADS')
  //     .orderBy('latestMessage.createdAt', 'desc')
  //     .onSnapshot(querySnapshot => {
  //       const threads = querySnapshot.docs.map(documentSnapshot => {
  //         return {
  //           _id: documentSnapshot.id,
  //           // give defaults
  //           name: '',

  //           latestMessage: {
  //             text: ''
  //           },
  //           ...documentSnapshot.data()
  //         };
  //       });

  //       setThreads(threads);

  //       if (loading) {
  //         setLoading(false);
  //       }
  //     });

  //   /**
  //    * unsubscribe listener
  //    */
  //   return () => unsubscribe();
  // }, []);

  if (loading) {
    return <Loading />;
  }

  return (
    <View style={styles.container}>
      <Searchbar
      placeholder="Search"
      onChangeText={setSearchQuery}
      value={searchQuery}
    />
      <FlatList
        data={threads}
        keyExtractor={item => item._id}
        ItemSeparatorComponent={() => <Divider />}
        renderItem={({ item }) => (
          <TouchableOpacity
            onPress={() => navigation.navigate('Room', { thread: item })}
          >
            <List.Item
              title={item.name}
              description={item.latestMessage.text}
              titleNumberOfLines={1}
              titleStyle={styles.listTitle}
              descriptionStyle={styles.listDescription}
              descriptionNumberOfLines={1}
              style={{ backgroundColor: '#f5f5f5', ...EFFECTS.shadow, margin: 5, borderRadius: 10, padding: 10 }}
            />
          </TouchableOpacity>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#f5f5f5',
    flex: 1
  },
  listTitle: {
    fontSize: 22,
    // EFFECTS
  },
  listDescription: {
    fontSize: 16
  }
});
