import axios from 'axios';
import { buildApiUrl } from '../config/appConfig';

export interface AppointmentPayload {
  [key: string]: unknown;
}

export const getAppointments = () => axios.get(buildApiUrl('/appointments'));

export const createAppointment = (appointmentData: AppointmentPayload) =>
  axios.post(buildApiUrl('/appointments'), appointmentData);

export const updateAppointment = (id: string, appointmentData: AppointmentPayload) =>
  axios.put(buildApiUrl(`/appointments/${id}`), appointmentData);

export const deleteAppointment = (id: string) =>
  axios.delete(buildApiUrl(`/appointments/${id}`));
