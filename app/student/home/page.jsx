import { Calendar, User } from 'iconsax-react';
import { Bell, Mail, Search } from 'lucide-react';
import React from 'react';

// Composant pour l'avatar (utilisé dans la table)
const Avatar = ({ src, alt }) => (
    <img className="w-8 h-8 rounded-full object-cover" src={src} alt={alt} />
);

// Composant pour l'icône de flèche (à droite de l'en-tête)
const ArrowIcon = () => (
    <svg className="w-4 h-4 ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7"></path>
    </svg>
);

// Composant principal du tableau de bord
const HotelDashboard = () => {

    // --- Données Statiques pour les Cartes ---
    const statsCards = [
        {
            title: "Active bookings",
            value: "85%",
            comparison: "+5%",
            comparisonText: "Compared to (114 last month)",
            color: "text-green-500",
        },
        {
            title: "Room occupancy",
            value: "65%",
            comparison: "-10%",
            comparisonText: "Compared to (75% last month)",
            color: "text-red-500",
        },
        {
            title: "Guest satisfaction",
            value: "4.7/5",
            comparison: "+7%",
            comparisonText: "Compared to (4.3/5 last month)",
            color: "text-green-500",
        },
    ];

    // --- Données Statiques pour la Table des Nouvelles Réservations ---
    const newBookings = [
        { id: "#1223", name: "Alex Trie", email: "Alex08@gmail.com", room: "S-01", type: "Single", checkedIn: "Jan 21, 2025", checkedOut: "Jan 26, 2025", status: "New", avatar: "" },
        { id: "#1224", name: "Annette Black", email: "Ann23@gmail.com", room: "S-22", type: "Single", checkedIn: "Jan 8, 2025", checkedOut: "Jan 20, 2025", status: "Checked In", avatar: "" },
        { id: "#1225", name: "Jerome Bell", email: "JB002@gmail.com", room: "D-08", type: "Double", checkedIn: "Jan 13, 2025", checkedOut: "Jan 21, 2025", status: "Confirmed", avatar: "" },
        { id: "#1226", name: "Jenny Wilson", email: "WilSon77@gmail.com", room: "D-05", type: "Double", checkedIn: "Jan 27, 2025", checkedOut: "Jan 28, 2025", status: "Checked Out", avatar: "" },
        { id: "#1227", name: "Kristin Watson", email: "Kris09@gmail.com", room: "De-02", type: "Deluxe", checkedIn: "Jan 7, 2025", checkedOut: "Jan 20, 2025", status: "Cancelled", avatar: "" },
    ];
    
    // Fonction pour déterminer le style du statut
    const getStatusStyle = (status) => {
        switch (status) {
            case 'New': return "bg-purple-100 text-purple-700";
            case 'Checked In': return "bg-green-100 text-green-700";
            case 'Confirmed': return "bg-blue-100 text-blue-700";
            case 'Checked Out': return "bg-gray-100 text-gray-700";
            case 'Cancelled': return "bg-red-100 text-red-700";
            default: return "bg-gray-100 text-gray-700";
        }
    };


    return (
        <div className="min-h-screen bg-gray-100 pt-6">
            
           <header className="bg-gradient-to-br from-[#02044a] via-[#1f214d] to-[#02044a] text-white mx-6 rounded-xl min-h-[240px]" >
        <div className="max-w-[1400px] mx-auto px-6 py-4">
          <div className="flex items-center justify-between mb-8">
            {/* Logo */}
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-purple-600 rounded-lg flex items-center justify-center">
                <div className="w-6 h-6 border-2 border-white rounded-full"></div>
              </div>
              <span className="text-xl font-semibold">Inntegrate</span>
            </div>

            {/* Navigation */}
            <nav className="flex items-center gap-8">
              <a href="#" className="text-white font-medium">Dashboard</a>
              <a href="#" className="text-gray-400 hover:text-white transition-colors">Guests</a>
              <a href="#" className="text-gray-400 hover:text-white transition-colors">Reservations</a>
              <a href="#" className="text-gray-400 hover:text-white transition-colors">Rooms</a>
              <a href="#" className="text-gray-400 hover:text-white transition-colors">Restaurant</a>
            </nav>

            {/* User Actions */}
            <div className="flex items-center gap-4">
              <button className="w-10 h-10 bg-gray-800 hover:bg-gray-700 rounded-full flex items-center justify-center transition-colors">
                <Search className="w-5 h-5" />
              </button>
              <button className="w-10 h-10 bg-gray-800 hover:bg-gray-700 rounded-full flex items-center justify-center transition-colors">
                <Mail className="w-5 h-5" />
              </button>
              <button className="w-10 h-10 bg-gray-800 hover:bg-gray-700 rounded-full flex items-center justify-center transition-colors">
                <Bell className="w-5 h-5" />
              </button>
              <div className="w-10 h-10 bg-gradient-to-br from-purple-400 to-pink-400 rounded-full flex items-center justify-center">
                <User className="w-6 h-6 text-white" />
              </div>
            </div>
          </div>

          {/* Welcome Section */}
          <div className="flex items-center justify-between">
            <h1 className="text-4xl font-bold">Good morning, Alex!</h1>
            <div className="flex items-center gap-3">
              <Calendar className="w-5 h-5 text-gray-400" />
              <span className="text-gray-300">January 9, 2024</span>
              <button className="ml-4 px-6 py-2.5 bg-[#2f80ED] hover:bg-[#1c5bbf] rounded-lg font-medium flex items-center gap-2 transition-colors">
                + New reservation
              </button>
            </div>
          </div>
        </div>
      </header>

            <main className="p-6">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

                    {/* Colonne Gauche : Réservations Récentes */}
                    <div className="lg:col-span-2 ">

                          {/* --- 3. Cartes de Statistiques et Actions --- */}
                    <div className="grid grid-cols-1 md:grid-cols-5 gap-4 mb-6">
                        
                        {/* Boutons d'Action */}
                        <button className="flex flex-col justify-center items-center p-4 bg-green-500 text-white rounded-xl shadow-lg hover:bg-green-600 transition col-span-1">
                            <svg className="w-6 h-6 mb-2" fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-8.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd"></path></svg>
                            Check in
                        </button>
                        <button className="flex flex-col justify-center items-center p-4 bg-gray-900 text-white rounded-xl shadow-lg hover:bg-gray-800 transition col-span-1">
                            <svg className="w-6 h-6 mb-2" fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm-3.707-9.293a1 1 0 00-1.414 1.414L9 13.414l4.707-4.707a1 1 0 00-1.414-1.414L9 10.586 6.707 8.293z" clipRule="evenodd"></path></svg>
                            Check out
                        </button>

                        {/* Cartes de Statistiques */}
                        {statsCards.map((card, index) => (
                            <div key={index} className="bg-white p-4 rounded-xl shadow-lg border-l-4 border-white">
                                <p className="text-xs text-gray-500 mb-1">{card.title}</p>
                                <div className="flex items-baseline mb-1">
                                    <span className="text-3xl font-bold text-gray-900 mr-2">{card.value}</span>
                                    <span className={`text-sm font-semibold ${card.color}`}>{card.comparison}</span>
                                </div>
                                <p className="text-xs text-gray-400">{card.comparisonText}</p>
                            </div>
                        ))}
                    </div>

                    <div className="bg-white p-6 rounded-xl shadow-lg">
                          <div className="flex justify-between items-center mb-4">
                            <div>
                                <h3 className="text-xl font-semibold text-gray-900">New booking</h3>
                                <p className="text-sm text-gray-500">Recent guests reservations list</p>
                            </div>
                            <div className="flex items-center text-sm font-semibold text-gray-700 cursor-pointer">
                                Today 
                                <svg className="w-4 h-4 ml-1" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
                            </div>
                        </div>

                        {/* Table des Réservations */}
                        <div className="overflow-x-auto">
                            <table className="min-w-full divide-y divide-gray-200">
                                <thead className="bg-white text-xs text-gray-500 uppercase tracking-wider">
                                    <tr>
                                        <th className="px-3 py-3 text-left">Booking ID</th>
                                        <th className="px-3 py-3 text-left">Guest name</th>
                                        <th className="px-3 py-3 text-left">Email</th>
                                        <th className="px-3 py-3 text-left">Room number</th>
                                        <th className="px-3 py-3 text-left">Room type</th>
                                        <th className="px-3 py-3 text-left">Checked In</th>
                                        <th className="px-3 py-3 text-left">Checked Out</th>
                                        <th className="px-3 py-3 text-left">Status</th>
                                        <th className="px-3 py-3 text-right"></th>
                                    </tr>
                                </thead>
                                <tbody className="bg-white divide-y divide-gray-200 text-sm text-gray-800">
                                    {newBookings.map((booking) => (
                                        <tr key={booking.id} className="hover:bg-gray-50 transition-colors">
                                            <td className="px-3 py-3 font-semibold text-purple-600">{booking.id}</td>
                                            <td className="px-3 py-3 flex items-center">
                                                <Avatar src={booking.avatar} alt={booking.name} />
                                                <span className="ml-2 font-medium">{booking.name}</span>
                                            </td>
                                            <td className="px-3 py-3">{booking.email}</td>
                                            <td className="px-3 py-3">{booking.room}</td>
                                            <td className="px-3 py-3">{booking.type}</td>
                                            <td className="px-3 py-3">{booking.checkedIn}</td>
                                            <td className="px-3 py-3">{booking.checkedOut}</td>
                                            <td className="px-3 py-3">
                                                <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${getStatusStyle(booking.status)}`}>
                                                    {booking.status}
                                                </span>
                                            </td>
                                            <td className="px-3 py-3 text-right">
                                                <button className="text-gray-400 hover:text-gray-600">
                                                    <ArrowIcon />
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                      
                    </div>

                    {/* Colonne Droite : Graphique des Réservations/Catégories */}
                    <div className="lg:col-span-1 space-y-6">
                        {/* Bloc 1 : Réservations Mensuelles (Graphique à Barres) */}
                        <div className="bg-white p-6 rounded-xl shadow-lg">
                            <div className="flex justify-between items-center mb-4">
                                <div>
                                    <h3 className="text-xl font-semibold text-gray-900">Booking</h3>
                                    <p className="text-sm text-gray-500">Monthly bookings and revenue</p>
                                </div>
                                <div className="flex items-center text-sm font-semibold text-gray-700 cursor-pointer">
                                    Quantity 
                                    <svg className="w-4 h-4 ml-1" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
                                </div>
                            </div>
                            
                            {/* Simulation du Graphique à Barres (Stack/Barres) */}
                            <div className="flex justify-between items-end h-32 relative pt-8">
                                {/* Valeurs Y (verticales) */}
                                <div className="absolute left-0 top-0 text-xs text-gray-400">455</div>
                                <div className="absolute left-1/3 top-0 text-xs text-gray-400">409</div>
                                <div className="absolute right-0 top-0 text-xs text-gray-400">222</div>
                                
                                {/* Barres */}
                                <div className="w-1/4 h-full flex flex-col justify-end">
                                    <div className="h-4/5 bg-gray-200 rounded-t-sm"></div>
                                    <p className="text-xs text-gray-500 mt-1 text-center">January</p>
                                </div>
                                <div className="w-1/4 h-full flex flex-col justify-end relative">
                                    <div className="h-4/5 bg-gray-200 rounded-t-sm"></div>
                                    <div className="absolute w-full top-1/2" style={{ height: '40%' }}>
                                        <div className="h-full w-full bg-pink-600 rounded-t-sm rounded-b-sm" style={{ clipPath: 'polygon(0 0, 100% 0, 100% 60%, 0 60%)' }}></div>
                                        <div className="h-full w-full bg-purple-600 opacity-80" style={{ clipPath: 'polygon(0 60%, 100% 60%, 100% 100%, 0 100%)' }}></div>
                                    </div>
                                    <p className="text-xs text-gray-500 mt-1 text-center">February</p>
                                </div>
                                <div className="w-1/4 h-full flex flex-col justify-end">
                                    <div className="h-3/5 bg-gray-200 rounded-t-sm"></div>
                                    <div className="absolute w-full top-2/5" style={{ height: '60%' }}>
                                        <div className="h-full w-full bg-purple-400 rounded-t-sm" style={{ clipPath: 'polygon(0 0, 100% 0, 100% 40%, 0 40%)', opacity: 0.6 }}></div>
                                    </div>
                                    <p className="text-xs text-gray-500 mt-1 text-center">March</p>
                                </div>
                            </div>
                        </div>

                        {/* Bloc 2 : Catégories de Chambres (Graphique en Tarte) */}
                        <div className="bg-white p-6 rounded-xl shadow-lg">
                            <div className="flex justify-between items-center mb-4">
                                <h3 className="text-xl font-semibold text-gray-900">Top category</h3>
                                <div className="flex items-center text-sm font-semibold text-gray-700 cursor-pointer">
                                    Weekly 
                                    <svg className="w-4 h-4 ml-1" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
                                </div>
                            </div>

                            {/* Simulation du Graphique en Tarte (Donut Chart) */}
                            <div className="flex justify-center items-center h-48 relative">
                                {/* Conteneur du Tarte (utilise un cône de dégradé pour la simulation) */}
                                <div 
                                    className="w-40 h-40 rounded-full flex items-center justify-center relative"
                                    style={{
                                        background: `conic-gradient(
                                            #5B21B6 0% 56%, /* Purple for Double */
                                            #3B82F6 56% 86%, /* Blue for Single */
                                            #EC4899 86% 100% /* Pink for Deluxe */
                                        )`,
                                    }}
                                >
                                    {/* Trou central blanc */}
                                    <div className="w-2/3 h-2/3 bg-white rounded-full relative z-10 flex flex-col items-center justify-center">
                                        <span className="text-2xl font-bold text-gray-900">56%</span>
                                        <span className="text-xs text-gray-500">Double room</span>
                                    </div>
                                </div>

                                {/* Légende (simulée pour correspondre au design) */}
                                <div className="absolute bottom-0 flex justify-between w-full p-4">
                                    <div className="text-center text-sm font-semibold">
                                        <div className="text-blue-600">30%</div>
                                        <p className="text-xs text-gray-500">Single room</p>
                                    </div>
                                    <div className="text-center text-sm font-semibold">
                                        <div className="text-pink-600">14%</div>
                                        <p className="text-xs text-gray-500">Deluxe room</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

            </main>
        </div>
    );
};

export default HotelDashboard;