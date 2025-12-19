// screens/HomeScreen.js
import React, { useEffect, useState, useCallback } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  FlatList, 
  ActivityIndicator, 
  Alert, 
  Pressable 
} from 'react-native';
import { useAuth } from '../../AuthContext';    
import apiClient from '../../apiClient'; 
import { COLORS, SIZES } from '../../constants/theme';
import StyledButton from '../../components/StyledButton';
import Event from '../../components/event';

export default function HomeScreen() {
  const { logout } = useAuth();

  // --- Estados ---
  const [usuarios, setUsuarios] = useState([]);
  const [eventos, setEventos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Estado para edición de eventos
  const [editingEvent, setEditingEvent] = useState(null);
  const [isEditModalVisible, setEditModalVisible] = useState(false);

  // --- Funciones de Carga ---
  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [userResponse, eventResponse] = await Promise.all([
        apiClient.get('/user'),
        apiClient.get('/event'),
      ]);
      setUsuarios(userResponse.data);
      setEventos(eventResponse.data);
    } catch (e) {
      console.error('Error pidiendo datos protegidos:', e);
      setError('Falló la carga de datos.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // --- Función de Borrado ---
  const handleDeleteEvent = async (eventId) => {
    try {
      await apiClient.delete(`/event/${eventId}`);
      Alert.alert('Éxito', 'Evento eliminado correctamente.');
      fetchData();
    } catch (error) {
      console.error('Error eliminando evento:', error);
      Alert.alert('Error', 'No se pudo eliminar el evento.');
    }
  };

  // --- Función para abrir el modal de edición ---
  const handleEditEvent = (event) => {
    setEditingEvent(event);
    setEditModalVisible(true);
  };

  // --- Función para guardar los cambios ---
  const handleSaveEvent = async (updatedEvent) => {
    try {
      await apiClient.put(`/event/${editingEvent._id}`, updatedEvent);
      Alert.alert('Éxito', 'Evento actualizado correctamente.');
      setEditModalVisible(false);
      fetchData();
    } catch (error) {
      console.error('Error actualizando evento:', error);
      Alert.alert('Error', 'No se pudo actualizar el evento.');
    }
  };

  // --- Renderers ---
  const renderEventItem = ({ item }) => (
    <View style={styles.card}>
      <Pressable
        style={styles.deleteButton}
        onPress={() => handleDeleteEvent(item._id)}
      >
        <Text style={styles.deleteButtonText}>X</Text>
      </Pressable>
      <Text style={styles.cardTitle}>{item.name}</Text>
      <Text style={styles.cardText}>Horario: {item.schedule}</Text>
      {item.address && <Text style={styles.cardDate}>Dirección: {item.address}</Text>}

      <View style={styles.buttonWrapper}>
        <StyledButton title="Editar" onPress={() => handleEditEvent(item)} />
      </View>
    </View>
  );

  // --- Pantallas de Carga / Error ---
  if (loading && !usuarios.length) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={COLORS.primary} />
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.center}>
        <Text style={styles.errorText}>{error}</Text>
        <StyledButton title="Reintentar" onPress={fetchData} />
      </View>
    );
  }

  // --- JSX Principal ---
  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Eventos</Text>
        <Pressable onPress={logout}>
          <Text style={styles.logoutButton}>Cerrar Sesión</Text>
        </Pressable>
      </View>

      <FlatList
        data={eventos}
        keyExtractor={(item) => item._id}
        renderItem={renderEventItem}
        contentContainerStyle={styles.scrollContainer}
        ListEmptyComponent={<Text style={styles.cardText}>No hay eventos disponibles.</Text>}
      />

      {/* Modal para editar eventos */}
      <Event
        visible={isEditModalVisible}
        event={editingEvent}
        onClose={() => setEditModalVisible(false)}
        onSave={handleSaveEvent}
      />
    </View>
  );
}

// --- Estilos ---
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.grayLight,
    paddingTop: 20,
  },
  scrollContainer: {
    alignItems: 'center',
    padding: SIZES.padding,
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: SIZES.padding,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: SIZES.padding,
    marginBottom: SIZES.base,
  },
  title: {
    fontSize: SIZES.h1,
    fontWeight: 'bold',
    color: COLORS.primary,
  },
  logoutButton: {
    color: COLORS.primary,
    fontWeight: 'bold',
    fontSize: SIZES.body3,
  },
  card: {
    backgroundColor: COLORS.white,
    borderRadius: SIZES.radius,
    padding: SIZES.padding,
    marginBottom: SIZES.base * 2,
    width: '100%',
    maxWidth: 400,
    elevation: 2,
    borderWidth: 1,
    borderColor: COLORS.grayMedium,
  },
  cardTitle: {
    fontSize: SIZES.h3,
    fontWeight: 'bold',
    color: COLORS.black,
    paddingRight: SIZES.padding,
  },
  cardText: {
    fontSize: SIZES.body3,
    color: COLORS.grayDark,
    marginTop: SIZES.base / 2,
  },
  cardDate: {
    fontSize: 14,
    color: COLORS.grayDark,
    fontStyle: 'italic',
    marginTop: SIZES.base,
  },
  deleteButton: {
    position: 'absolute',
    top: 10,
    right: 10,
    zIndex: 1,
    padding: 5,
  },
  deleteButtonText: {
    color: COLORS.danger,
    fontSize: 16,
    fontWeight: '600',
  },
  buttonWrapper: {
    marginTop: 10,
  },
  errorText: {
    color: COLORS.danger,
    textAlign: 'center',
    fontSize: SIZES.h3,
    marginBottom: SIZES.padding,
  },
});