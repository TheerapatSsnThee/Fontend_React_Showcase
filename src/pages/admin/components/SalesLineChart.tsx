import React from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { SalesDataPoint } from '../../../store/adminSlice';

interface SalesLineChartProps {
  data: SalesDataPoint[];
}

const SalesLineChart: React.FC<SalesLineChartProps> = ({ data }) => {
  const formatYAxis = (tickItem: number) => {
    if (tickItem >= 1000) {
      return (tickItem / 1000) + 'k';
    }
    return tickItem.toLocaleString();
  };
  
  const formatDate = (tickItem: string) => {
      const date = new Date(tickItem);
      // เพิ่มการแสดงปีถ้าช่วงข้อมูลยาว
      const options: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'short' };
      if (data.length > 30) {
          options.year = '2-digit';
      }
      return date.toLocaleDateString('en-GB', options);
  }

  return (
    <ResponsiveContainer width="100%" height={400}>
      <LineChart
        data={data}
        margin={{
          top: 5,
          right: 30,
          left: 20,
          bottom: 5,
        }}
      >
        <CartesianGrid strokeDasharray="3 3" />
        <XAxis dataKey="date" tickFormatter={formatDate} />
        <YAxis tickFormatter={formatYAxis}/>
        <Tooltip formatter={(value: number) => [`฿${value.toLocaleString()}`, 'Sales']} />
        <Legend />
        <Line type="monotone" dataKey="sales" name="Total Sales" stroke="#4f46e5" strokeWidth={2} activeDot={{ r: 8 }} />
      </LineChart>
    </ResponsiveContainer>
  );
};

export default SalesLineChart;