'use client';

import React, { useState } from 'react'
import { Users, DollarSign, Wallet, Receipt, Menu, Search, Bell, Moon, Download, Plus, MoreVertical, MoreHorizontal, Calendar, LayoutGrid, List, ChevronDown, CheckCircle, XCircle, Clock } from 'lucide-react';
import Sidebar from '../component/SidebarAdmin';

export default function PayrollDashboard() {
  const [activeMenu, setActiveMenu] = useState('Payroll');
  const [viewMode, setViewMode] = useState('list');

  const employees = [
    { name: 'Ralph Edwards', designation: 'Full Stack Developer', type: 'Salary', date: 'September 01,2025', payment: '$12,400.00', taxes: '$25.00', total: '$12,375.00', status: 'Paid' },
    { name: 'Marvin McKinney', designation: 'UI Developer', type: 'Salary', date: 'September 01,2025', payment: '$15,000.00', taxes: '$25.00', total: '$14,975.00', status: 'Pending' },
    { name: 'Gray Noal', designation: 'React Developer', type: 'Salary', date: 'September 02,2025', payment: '$17,415.00', taxes: '$28.00', total: '$17,387.00', status: 'Paid' },
    { name: 'Arlene McCoy', designation: 'Business Analyst', type: 'Bonus', date: 'September 03,2025', payment: '$4,516.00', taxes: '$18.00', total: '$4,498.00', status: 'Canceled' },
    { name: 'Annette Black', designation: 'Jr.Java Developer', type: 'Hourly', date: 'September 03,2025', payment: '$4,517.09', taxes: '$18.00', total: '$4,499.09', status: 'Paid' },
    { name: 'Robert Downey Jr.', designation: 'Sr.UI Developer', type: 'Salary', date: 'September 03,2025', payment: '$33,500.00', taxes: '$55.00', total: '$33,445.00', status: 'Paid' },
  ];

  const departments = ['Accounti...', 'HR', 'Design', 'Developm...', 'Sales', 'IT', 'Marketing', 'Others'];

  return (
    <div className="flex h-screen bg-white">
      <main className="flex-1 overflow-auto">
        {/* Header */}
        <header className="bg-white border-b border-gray-200 px-8 py-5">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Payroll Overview</h1>
              <p className="text-sm text-gray-500 mt-1">Handle salaries, deductions, and payouts seamlessly.</p>
            </div>
            <div className="flex items-center gap-3">
              <button className="p-2 hover:bg-gray-50 rounded-lg">
                <Moon className="w-5 h-5 text-gray-600" />
              </button>
              <button className="p-2 hover:bg-gray-50 rounded-lg relative">
                <Bell className="w-5 h-5 text-gray-600" />
                <div className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full"></div>
              </button>
              <div className="flex items-center gap-3 ml-3">
                <img src="/api/placeholder/40/40" alt="Profile" className="w-10 h-10 rounded-full" />
                <div>
                  <div className="text-sm font-semibold text-gray-900">Brooklyn Simmons</div>
                  <div className="text-xs text-gray-500">brooklyn.simmons@gmail.com</div>
                </div>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between mt-6">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-2.5 w-4 h-4 text-gray-400" />
              <input
                type="text"
                placeholder="Search employee..."
                className="w-full pl-9 pr-8 py-2 bg-gray-50 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
              />
              <span className="absolute right-3 top-2.5 text-xs text-gray-400">⌘/</span>
            </div>
            <div className="flex items-center gap-3">
              <button className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 rounded-lg border border-gray-200">
                <Menu className="w-4 h-4" />
                Advance Filter
              </button>
              <button className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 rounded-lg border border-gray-200">
                <Calendar className="w-4 h-4" />
                This Month
              </button>
              <button className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 rounded-lg border border-gray-200">
                <Download className="w-4 h-4" />
                Export
              </button>
              <button className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-[#00B383] hover:bg-purple-700 rounded-lg">
                <Plus className="w-4 h-4" />
                Add a New Payroll
              </button>
            </div>
          </div>
        </header>

      <div className="grid grid-cols-4 gap-6 p-8">
  {/* Total des employés */}
  <div className="bg-[#F6F6F6] rounded-xl p-3 border border-[#EFEFEF]">
    <div className="flex items-center justify-between mb-4">
      <span className="text-sm font-medium text-gray-600">Total Employés</span>
      <Users className="w-5 h-5 text-gray-400" />
    </div>
    <div className="flex p-4 items-end justify-between bg-white drop-shadow-md rounded-md border border-slate-100">
      <div>
        <div className="text-3xl font-bold text-gray-900">1356</div>
        <div className="text-xs text-gray-500 mt-1">Mise à jour : 07 Nov 2025</div>
      </div>
      <div className="flex items-center gap-1 text-green-600 text-sm font-medium">
        <span>↑</span>
        <span>+2.4%</span>
      </div>
    </div>
  </div>

  {/* Présents aujourd’hui */}
  <div className="bg-[#F6F6F6] rounded-xl p-3 border border-[#EFEFEF]">
    <div className="flex items-center justify-between mb-4">
      <span className="text-sm font-medium text-gray-600">Présents aujourd’hui</span>
      <CheckCircle className="w-5 h-5 text-gray-400" />
    </div>
    <div className="flex p-4 items-end justify-between bg-white drop-shadow-md rounded-md border border-slate-100">
      <div>
        <div className="text-3xl font-bold text-gray-900">1289</div>
        <div className="text-xs text-gray-500 mt-1">Mise à jour : 07 Nov 2025</div>
      </div>
      <div className="flex items-center gap-1 text-green-600 text-sm font-medium">
        <span>↑</span>
        <span>+1.8%</span>
      </div>
    </div>
  </div>

  {/* Absents aujourd’hui */}
  <div className="bg-[#F6F6F6] rounded-xl p-3 border border-[#EFEFEF]">
    <div className="flex items-center justify-between mb-4">
      <span className="text-sm font-medium text-gray-600">Absents aujourd’hui</span>
      <XCircle className="w-5 h-5 text-gray-400" />
    </div>
    <div className="flex p-4 items-end justify-between bg-white drop-shadow-md rounded-md border border-slate-100">
      <div>
        <div className="text-3xl font-bold text-gray-900">67</div>
        <div className="text-xs text-gray-500 mt-1">Mise à jour : 07 Nov 2025</div>
      </div>
      <div className="flex items-center gap-1 text-red-600 text-sm font-medium">
        <span>↓</span>
        <span>-0.9%</span>
      </div>
    </div>
  </div>

  {/* Retards enregistrés */}
  <div className="bg-[#F6F6F6] rounded-xl p-3 border border-[#EFEFEF]">
    <div className="flex items-center justify-between mb-4">
      <span className="text-sm font-medium text-gray-600">Retards enregistrés</span>
      <Clock className="w-5 h-5 text-gray-400" />
    </div>
    <div className="flex p-4 items-end justify-between bg-white drop-shadow-md rounded-md border border-slate-100">
      <div>
        <div className="text-3xl font-bold text-gray-900">24</div>
        <div className="text-xs text-gray-500 mt-1">Mise à jour : 07 Nov 2025</div>
      </div>
      <div className="flex items-center gap-1 text-yellow-600 text-sm font-medium">
        <span>↔</span>
        <span>0.0%</span>
      </div>
    </div>
  </div>
</div>

        <div className="mx-8 mb-8 rounded-xl border border-gray-200 bg-[#F6F6F6]">
          <div className="flex items-center justify-between p-6 ">
            <h3 className="text-lg font-semibold text-gray-900">Employees Payroll List</h3>
            <div className="flex items-center gap-2">
              <button 
                onClick={() => setViewMode('list')}
                className={`p-2 rounded-lg ${viewMode === 'list' ? 'bg-[#00B383] text-white' : 'text-gray-600 hover:bg-gray-50'}`}
              >
                <List className="w-5 h-5" />
              </button>
              <button 
                onClick={() => setViewMode('grid')}
                className={`p-2 rounded-lg ${viewMode === 'grid' ? 'bg-[#00B383] text-white' : 'text-gray-600 hover:bg-gray-50'}`}
              >
                <LayoutGrid className="w-5 h-5" />
              </button>
            </div>
          </div>
          
          <div className="overflow-x-auto  mx-4 bg-white rounded-lg border border-[#E2E2E2]">
            <table className="w-full">
              <thead className="bg-[#F9F9F9] border-b border-gray-200">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-600">Employee</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-600">Designation</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-600">Payroll Type</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-600">Payment Date</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-600">Payment</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-600">Taxes</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-600">Total Pay</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-600">Status</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-600">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {employees.map((employee, index) => (
                  <tr key={index} className="hover:bg-slate-50">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <img src={`/api/placeholder/32/32`} alt="" className="w-8 h-8 rounded-full" />
                        <span className="text-sm font-medium text-gray-900">{employee.name}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-600">{employee.designation}</td>
                    <td className="px-6 py-4 text-sm text-gray-600">{employee.type}</td>
                    <td className="px-6 py-4 text-sm text-gray-600">{employee.date}</td>
                    <td className="px-6 py-4 text-sm font-medium text-gray-900">{employee.payment}</td>
                    <td className="px-6 py-4 text-sm text-gray-600">{employee.taxes}</td>
                    <td className="px-6 py-4 text-sm font-medium text-gray-900">{employee.total}</td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex px-2.5 py-1 rounded-full text-xs font-medium ${
                        employee.status === 'Paid' ? 'bg-green-100 text-green-700' :
                        employee.status === 'Pending' ? 'bg-yellow-100 text-yellow-700' :
                        'bg-red-100 text-red-700'
                      }`}>
                        {employee.status}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <button className="p-1 hover:bg-gray-100 rounded">
                        <MoreHorizontal className="w-5 h-5 text-gray-400" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </main>
    </div>
  );
}