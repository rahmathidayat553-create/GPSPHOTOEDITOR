// Utility to format dates like: "Senin, 15/12/2025 08:10 AM GMT +08:00"

const DAYS_ID = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];

export const formatGPSDate = (dateStr: string, timeStr: string, timezone: string): string => {
  if (!dateStr || !timeStr) return '';

  const dateObj = new Date(`${dateStr}T${timeStr}`);
  
  if (isNaN(dateObj.getTime())) return '';

  const dayName = DAYS_ID[dateObj.getDay()];
  const day = dateObj.getDate().toString().padStart(2, '0');
  const month = (dateObj.getMonth() + 1).toString().padStart(2, '0');
  const year = dateObj.getFullYear();

  // Convert 24h to 12h format
  let hours = dateObj.getHours();
  const minutes = dateObj.getMinutes().toString().padStart(2, '0');
  const ampm = hours >= 12 ? 'PM' : 'AM';
  
  hours = hours % 12;
  hours = hours ? hours : 12; // the hour '0' should be '12'
  const hoursStr = hours.toString().padStart(2, '0');

  // Construct the final string: "Senin, 15/12/2025 08:10 AM GMT +08:00"
  // Note: We use the manually provided timezone string to ensure flexibility
  return `${dayName}, ${day}/${month}/${year} ${hoursStr}:${minutes} ${ampm} ${timezone}`;
};

export const getCurrentDateString = (): string => {
    const now = new Date();
    return now.toISOString().split('T')[0];
}

export const getCurrentTimeString = (): string => {
    const now = new Date();
    return now.toTimeString().split(' ')[0].substring(0, 5);
}
