import React, { createContext, useContext, useMemo, useState } from 'react';
import {
  INITIAL_LEDGER,
  INITIAL_RESIDENTS_DIRECTORY,
  INITIAL_RESIDENT_STAY,
  INITIAL_ROOMS,
  INITIAL_TICKETS,
} from '../data/mockData';

const HostelContext = createContext(null);

const USD_EXCHANGE_RATE = 0.012; // Approx ₹1 -> $0.012 for dual-currency display

export function HostelProvider({ children }) {
  const [activeRole, setActiveRole] = useState('guest'); // 'guest' | 'admin'
  const [isAiDrawerOpen, setIsAiDrawerOpen] = useState(false);
  const [currency, setCurrency] = useState('INR'); // 'INR' | 'USD'
  const [rooms, setRooms] = useState(INITIAL_ROOMS);
  const [selectedBeds, setSelectedBeds] = useState([]);
  const [searchCriteria, setSearchCriteria] = useState({
    checkIn: '2026-12-10',
    checkOut: '2026-12-15',
    roomType: 'All',
    guests: 1,
    aiQuery: '',
    aiVibe: 'All',
    acFilter: 'All',
    maxPriceInr: 2000,
  });

  const [residentStay, setResidentStay] = useState(INITIAL_RESIDENT_STAY);
  const [ledger, setLedger] = useState(INITIAL_LEDGER);
  const [tickets, setTickets] = useState(INITIAL_TICKETS);
  const [residents, setResidents] = useState(INITIAL_RESIDENTS_DIRECTORY);
  const [lastBooking, setLastBooking] = useState(null);

  const nightsCount = useMemo(() => {
    const start = new Date(searchCriteria.checkIn);
    const end = new Date(searchCriteria.checkOut);
    if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) return 1;
    const diff = Math.round((end - start) / (1000 * 60 * 60 * 24));
    return diff > 0 ? diff : 1;
  }, [searchCriteria.checkIn, searchCriteria.checkOut]);

  const formatPrice = (inrAmount) => {
    if (currency === 'USD') {
      const usd = Math.max(1, Math.round(inrAmount * USD_EXCHANGE_RATE));
      return `$${usd.toLocaleString('en-US')}`;
    }
    return `₹${Math.round(inrAmount).toLocaleString('en-IN')}`;
  };

  const toggleBedSelection = (room, bed) => {
    if (bed.status === 'occupied') return;
    setSelectedBeds((prev) => {
      const exists = prev.some((item) => item.bedId === bed.id);
      if (exists) {
        return prev.filter((item) => item.bedId !== bed.id);
      }
      return [
        ...prev,
        {
          roomId: room.id,
          roomCode: room.code,
          roomName: room.name,
          roomType: room.type,
          bedId: bed.id,
          bedLabel: bed.label,
          tier: bed.tier,
          pricePerNight: room.pricePerNight,
        },
      ];
    });
  };

  const clearSelectedBeds = () => setSelectedBeds([]);

  const selectBedDirect = (room, bed) => {
    if (!room || !bed || bed.status === 'occupied') return;
    setSelectedBeds((prev) => {
      if (prev.some((item) => item.bedId === bed.id)) return prev;
      return [
        ...prev,
        {
          roomId: room.id,
          roomCode: room.code,
          roomName: room.name,
          roomType: room.type,
          bedId: bed.id,
          bedLabel: bed.label,
          tier: bed.tier,
          pricePerNight: room.pricePerNight,
        },
      ];
    });
  };

  // TODO: Connect backend API here (POST /api/bookings) to persist reservation & lock beds atomically.
  const confirmBooking = (guestDetails) => {
    const activeSelection =
      selectedBeds.length > 0
        ? selectedBeds
        : [
            {
              roomId: rooms[0].id,
              roomCode: rooms[0].code,
              roomName: rooms[0].name,
              roomType: rooms[0].type,
              bedId: rooms[0].beds[0].id,
              bedLabel: rooms[0].beds[0].label,
              tier: rooms[0].beds[0].tier,
              pricePerNight: rooms[0].pricePerNight,
            },
          ];

    const referenceId = `HS-${Math.floor(100000 + Math.random() * 900000)}`;
    const selectedBedIds = new Set(activeSelection.map((b) => b.bedId));

    setRooms((prevRooms) =>
      prevRooms.map((room) => ({
        ...room,
        beds: room.beds.map((bed) =>
          selectedBedIds.has(bed.id)
            ? { ...bed, status: 'occupied', resident: guestDetails.fullName }
            : bed
        ),
      }))
    );

    const newResident = {
      id: `RES-${Math.floor(200 + Math.random() * 799)}`,
      name: guestDetails.fullName,
      phone: guestDetails.phone,
      email: guestDetails.email,
      room: activeSelection[0].roomCode,
      bed: activeSelection.map((b) => b.bedLabel).join(', '),
      roomType: activeSelection[0].roomType,
      status: 'Check-In Today',
      checkIn: searchCriteria.checkIn,
      checkOut: searchCriteria.checkOut,
      rentStatus: 'Paid',
      kycVerified: Boolean(guestDetails.idFileName),
      idType: guestDetails.idFileName
        ? `Uploaded (${guestDetails.idFileName})`
        : 'Pending Upload',
    };

    setResidents((prev) => [newResident, ...prev]);

    const bookingRecord = {
      referenceId,
      guest: guestDetails,
      beds: activeSelection,
      checkIn: searchCriteria.checkIn,
      checkOut: searchCriteria.checkOut,
      nights: nightsCount,
      createdAt: new Date().toISOString(),
    };

    setLastBooking(bookingRecord);
    setSelectedBeds([]);
    return bookingRecord;
  };

  // TODO: Connect backend API here (POST /api/ledger/:invoiceId/pay) with Razorpay/Stripe webhook.
  const payInvoice = (invoiceId, method = 'UPI · Instant Pay') => {
    const today = new Date().toISOString().slice(0, 10);
    setLedger((prev) =>
      prev.map((inv) =>
        inv.id === invoiceId
          ? { ...inv, status: 'Paid', paidOn: today, method }
          : inv
      )
    );
  };

  // TODO: Connect backend API here (POST /api/tickets) to notify warden & housekeeping staff.
  const submitTicket = ({
    title,
    category,
    priority,
    notes,
    estimatedFix = '~3 hrs',
    aiTriaged = true,
  }) => {
    const newTicket = {
      id: `TKT-${Math.floor(900 + Math.random() * 99)}`,
      title,
      category,
      room: `Room ${residentStay.roomNumber} · Bed ${residentStay.bedLabel.split(' ')[0]}`,
      resident: residentStay.residentName,
      createdAt: 'Just now',
      priority,
      estimatedFix,
      aiTriaged,
      status: 'Open',
      notes: notes || 'Submitted via Resident Portal.',
    };
    setTickets((prev) => [newTicket, ...prev]);
    return newTicket;
  };

  // TODO: Connect backend API here (PATCH /api/tickets/:id) to persist ticket status transition.
  const updateTicketStatus = (ticketId, nextStatus) => {
    setTickets((prev) =>
      prev.map((t) => (t.id === ticketId ? { ...t, status: nextStatus } : t))
    );
  };

  // TODO: Connect backend API here (PATCH /api/residents/:id/assign-bed).
  const assignResidentBed = (residentId, roomCode, bedLabel) => {
    setResidents((prev) =>
      prev.map((r) =>
        r.id === residentId
          ? { ...r, room: roomCode, bed: bedLabel, status: 'Checked In' }
          : r
      )
    );
  };

  // TODO: Connect backend API here (PATCH /api/residents/:id/checkout).
  const checkoutResident = (residentId) => {
    setResidents((prev) =>
      prev.map((r) =>
        r.id === residentId ? { ...r, status: 'Checked Out' } : r
      )
    );
  };

  // Warden quick-action on /rooms: vacate an occupied bed or assign a walk-in resident
  const toggleBedOccupancyAdmin = (roomId, bedId, residentName = 'Walk-In Resident') => {
    setRooms((prev) =>
      prev.map((room) =>
        room.id !== roomId
          ? room
          : {
              ...room,
              beds: room.beds.map((bed) =>
                bed.id !== bedId
                  ? bed
                  : bed.status === 'occupied'
                  ? { ...bed, status: 'available', resident: undefined }
                  : { ...bed, status: 'occupied', resident: residentName }
              ),
            }
      )
    );
  };

  const value = {
    activeRole,
    setActiveRole,
    isAiDrawerOpen,
    setIsAiDrawerOpen,
    currency,
    setCurrency,
    formatPrice,
    rooms,
    selectedBeds,
    toggleBedSelection,
    selectBedDirect,
    clearSelectedBeds,
    searchCriteria,
    setSearchCriteria,
    nightsCount,
    residentStay,
    setResidentStay,
    ledger,
    payInvoice,
    tickets,
    submitTicket,
    updateTicketStatus,
    residents,
    assignResidentBed,
    checkoutResident,
    toggleBedOccupancyAdmin,
    confirmBooking,
    lastBooking,
  };

  return (
    <HostelContext.Provider value={value}>{children}</HostelContext.Provider>
  );
}

export function useHostel() {
  const ctx = useContext(HostelContext);
  if (!ctx) {
    throw new Error('useHostel must be used inside a HostelProvider');
  }
  return ctx;
}
