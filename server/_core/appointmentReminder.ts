/**
 * Appointment Reminder Service
 * Sends reminder emails 24 hours before appointments
 */

import sgMail from "@sendgrid/mail";
import { generateReminderEmail } from "./emailTemplates";
import { notifyOwner } from "./notification";

export interface AppointmentData {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  appointmentDate: string;
  appointmentTime: string;
  teamsLink: string;
  cancellationToken: string;
}

/**
 * Send reminder email 24 hours before appointment
 */
export async function sendAppointmentReminder(
  appointment: AppointmentData
): Promise<void> {
  if (!process.env.SENDGRID_API_KEY) {
    throw new Error("SENDGRID_API_KEY not configured");
  }

  sgMail.setApiKey(process.env.SENDGRID_API_KEY);

  try {
    const cancellationLink = `${process.env.VITE_FRONTEND_URL || "https://highlevel.business"}/api/cancel-appointment/${appointment.cancellationToken}`;

    const emailContent = generateReminderEmail({
      firstName: appointment.firstName,
      lastName: appointment.lastName,
      appointmentDate: appointment.appointmentDate,
      appointmentTime: appointment.appointmentTime,
      teamsLink: appointment.teamsLink,
      cancellationLink,
    });

    await sgMail.send({
      to: appointment.email,
      from: "noreply@highlevel.business",
      subject: "⏰ Rappel : Votre rendez-vous est demain !",
      html: emailContent,
    });

    console.log(`Reminder email sent to ${appointment.email} for appointment ${appointment.id}`);
  } catch (error) {
    console.error("Error sending reminder email:", error);
    throw error;
  }
}

/**
 * Schedule reminder email for all appointments
 * This should be called periodically (e.g., every hour)
 */
export async function scheduleAppointmentReminders(
  appointments: AppointmentData[]
): Promise<void> {
  const now = new Date();
  const tomorrow = new Date(now.getTime() + 24 * 60 * 60 * 1000);
  
  // Find appointments that should have reminders sent (within 24h window)
  const appointmentsToRemind = appointments.filter((apt) => {
    const [year, month, day] = apt.appointmentDate.split("-").map(Number);
    const [hour, minute] = apt.appointmentTime.split(":").map(Number);
    
    const appointmentDateTime = new Date(year, month - 1, day, hour, minute);
    const reminderTime = new Date(appointmentDateTime.getTime() - 24 * 60 * 60 * 1000);
    
    // Send reminder if we're within 1 hour of the reminder time
    return (
      reminderTime <= now &&
      reminderTime.getTime() + 60 * 60 * 1000 > now.getTime()
    );
  });

  // Send reminders
  for (const appointment of appointmentsToRemind) {
    try {
      await sendAppointmentReminder(appointment);
    } catch (error) {
      console.error(`Failed to send reminder for appointment ${appointment.id}:`, error);
      // Continue with other appointments even if one fails
    }
  }
}
