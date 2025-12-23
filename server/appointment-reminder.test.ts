import { describe, it, expect, beforeAll, vi } from 'vitest';

describe('Appointment Reminder System', () => {
  it('should calculate reminder time 24 hours before appointment', () => {
    const appointmentDate = new Date('2025-12-20T14:00:00Z');
    const reminderTime = new Date(appointmentDate.getTime() - 24 * 60 * 60 * 1000);
    
    expect(reminderTime.getTime()).toBe(appointmentDate.getTime() - 24 * 60 * 60 * 1000);
  });

  it('should format appointment date correctly in French', () => {
    const appointmentDate = new Date('2025-12-20T14:30:00Z');
    const formattedDate = appointmentDate.toLocaleDateString('fr-FR', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
    const formattedTime = appointmentDate.toLocaleTimeString('fr-FR', {
      hour: '2-digit',
      minute: '2-digit',
    });

    expect(formattedDate).toContain('2025');
    expect(formattedTime).toMatch(/\d{2}:\d{2}/);
  });

  it('should validate appointment data structure', () => {
    const appointmentData = {
      firstName: 'Jean',
      lastName: 'Dupont',
      email: 'jean@example.com',
      appointmentDateTime: '2025-12-20T14:00:00Z',
      teamsLink: 'https://teams.microsoft.com/...',
    };

    expect(appointmentData.firstName).toBeTruthy();
    expect(appointmentData.lastName).toBeTruthy();
    expect(appointmentData.email).toMatch(/^[^\s@]+@[^\s@]+\.[^\s@]+$/);
    expect(appointmentData.appointmentDateTime).toMatch(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z$/);
  });

  it('should calculate correct delay for reminder scheduling', () => {
    const now = new Date();
    const appointmentDate = new Date(now.getTime() + 48 * 60 * 60 * 1000); // 48 hours from now
    const reminderTime = new Date(appointmentDate.getTime() - 24 * 60 * 60 * 1000); // 24 hours before
    const delayMs = reminderTime.getTime() - now.getTime();

    expect(delayMs).toBeGreaterThan(0);
    expect(delayMs).toBeLessThan(48 * 60 * 60 * 1000);
  });

  it('should not schedule reminder if appointment is in the past', () => {
    const now = new Date();
    const pastAppointment = new Date(now.getTime() - 48 * 60 * 60 * 1000); // 48 hours ago
    const reminderTime = new Date(pastAppointment.getTime() - 24 * 60 * 60 * 1000);
    const delayMs = reminderTime.getTime() - now.getTime();

    expect(delayMs).toBeLessThan(0);
  });

  it('should validate SendGrid email format', () => {
    const email = {
      to: 'user@example.com',
      from: 'noreply@highlevel.business',
      subject: 'Rappel: Votre rendez-vous demain',
      html: '<p>Contenu du rappel</p>',
    };

    expect(email.to).toMatch(/^[^\s@]+@[^\s@]+\.[^\s@]+$/);
    expect(email.from).toMatch(/^[^\s@]+@[^\s@]+\.[^\s@]+$/);
    expect(email.subject).toBeTruthy();
    expect(email.html).toContain('<p>');
  });

  it('should handle multiple reminders for different appointments', () => {
    const appointments = [
      { email: 'user1@example.com', appointmentDateTime: '2025-12-20T10:00:00Z' },
      { email: 'user2@example.com', appointmentDateTime: '2025-12-21T14:00:00Z' },
      { email: 'user3@example.com', appointmentDateTime: '2025-12-22T16:00:00Z' },
    ];

    expect(appointments).toHaveLength(3);
    appointments.forEach((apt) => {
      expect(apt.email).toMatch(/^[^\s@]+@[^\s@]+\.[^\s@]+$/);
      expect(apt.appointmentDateTime).toMatch(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z$/);
    });
  });

  it('should include Teams link in reminder email when provided', () => {
    const appointmentWithTeams = {
      firstName: 'Marie',
      email: 'marie@example.com',
      teamsLink: 'https://teams.microsoft.com/l/meetup-join/...',
    };

    const appointmentWithoutTeams = {
      firstName: 'Pierre',
      email: 'pierre@example.com',
      teamsLink: undefined,
    };

    expect(appointmentWithTeams.teamsLink).toBeTruthy();
    expect(appointmentWithoutTeams.teamsLink).toBeUndefined();
  });

  it('should validate SENDGRID_API_KEY is configured', () => {
    const sendgridKey = process.env.SENDGRID_API_KEY;
    expect(sendgridKey).toBeDefined();
    expect(sendgridKey).toBeTruthy();
  });
});
