import React, { useState, useEffect } from 'react';
import { Modal, View, Text, StyleSheet, Pressable, KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
import { COLORS, SIZES } from '../constants/theme';
import StyledInput from './StyledInput';
import StyledButton from './StyledButton';

const Event = ({ visible, event, onClose, onSave }) => {
  const [name, setName] = useState('');
  const [schedule, setSchedule] = useState('');
  const [address, setAddress] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (event) {
      setName(event.name || '');
      setSchedule(event.schedule || '');
      setAddress(event.address || '');
    }
  }, [event]);

    const handleClose = () => {
        // Reset fields to original event data on close
        if (event) {
        setName(event.name || '');
        setAddress(event.address || '');
        setSchedule(event.schedule || '');
        }
        onClose();
    };

  const handleSave = async () => {
    if (!name || !schedule) {
      alert('Nombre y horario son obligatorios');
      return;
    }

    setLoading(true);
    try {
      await onSave({
        name,
        schedule,
        address: address || undefined
      });
      onClose();
    } catch (error) {
      console.error('Error al guardar evento:', error);
      alert('Error al actualizar el evento');
    } finally {
      setLoading(false);
    }
  };

 

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent={true}
      onRequestClose={handleClose}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.modalContainer}
      >
        <View style={styles.modalContent}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Editar Evento</Text>
            <Pressable onPress={handleClose} style={styles.closeButton}>
              <Text style={styles.closeButtonText}>×</Text>
            </Pressable>
          </View>

          <ScrollView style={styles.form}>
            <StyledInput
              placeholder="Nombre del Evento *"
              value={name}
              onChangeText={setName}
            />
            <StyledInput
              placeholder="Horario (ej. 15:00 - 17:00) *"
              value={schedule}
              onChangeText={setSchedule}
            />
            <StyledInput
              placeholder="Dirección del Evento"
              value={address}
              onChangeText={setAddress}
            />
            
            <View style={styles.buttonContainer}>
              <StyledButton
                title={loading ? "Guardando..." : "Guardar Cambios"}
                onPress={handleSave}
                disabled={loading}
              />
              <Pressable 
                style={styles.cancelButton} 
                onPress={handleClose}
                disabled={loading}
              >
                <Text style={styles.cancelButtonText}>Cancelar</Text>
              </Pressable>
            </View>
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
};

const styles = StyleSheet.create({
    modalContainer: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
      backgroundColor: 'rgba(0, 0, 0, 0.6)', 
      paddingHorizontal: SIZES.padding * 1.2, 
    },
    modalContent: {
      backgroundColor: COLORS.white,
      borderRadius: SIZES.radius * 2,
      width: '95%', 
      maxWidth: 480, 
      maxHeight: '85%', 
      shadowColor: COLORS.black,
      shadowOffset: { width: 0, height: 6 }, 
      shadowOpacity: 0.25, 
      shadowRadius: 12, 
      elevation: 12, 
    },
    modalHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      paddingVertical: SIZES.padding / 1.5, 
      paddingHorizontal: SIZES.padding,
      borderBottomWidth: 1,
      borderBottomColor: COLORS.grayLight,
    },
    modalTitle: {
      fontSize: SIZES.h2,
      fontWeight: '700', 
      color: COLORS.secondary,
    },
    closeButton: {
      padding: 8,
    },
    closeButtonText: {
      fontSize: 22, 
      color: COLORS.gray, 
      fontWeight: '600',
    },
    form: {
      paddingHorizontal: SIZES.padding * 1.1,
      paddingVertical: SIZES.padding / 1.2, 
    },
    buttonContainer: {
      marginTop: SIZES.base * 1.5, 
    },
    cancelButton: {
      paddingVertical: SIZES.padding / 2, 
      paddingHorizontal: SIZES.padding, 
      alignItems: 'center',
      marginVertical: SIZES.base * 1.2, 
    },
    cancelButtonText: {
      color: COLORS.grayMedium, 
      fontSize: SIZES.body3,
      fontWeight: '500', 
    },
  });

export default Event;