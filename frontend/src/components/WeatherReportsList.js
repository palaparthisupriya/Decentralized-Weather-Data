import React from 'react';
import { useQuery, gql } from '@apollo/client';

const GET_WEATHER_REPORTS = gql`
  query GetWeatherReports {
    weatherReports(orderBy: timestamp, orderDirection: desc) {
      id
      city
      temperature
      description
      timestamp
      requester
    }
  }
`;

function WeatherReportsList() {
  const { loading, error, data } = useQuery(GET_WEATHER_REPORTS, {
    pollInterval: 5000, // Poll every 5 seconds
  });

  if (loading) return <p>Loading historical weather reports...</p>;
  if (error) return <p>Error loading reports: {error.message}</p>;

  return (
    <div className="weather-reports">
      <h3>Historical Weather Reports</h3>
      {data.weatherReports.length === 0 ? (
        <p>No reports found yet.</p>
      ) : (
        <table style={{ width: '100%', textAlign: 'left', borderCollapse: 'collapse', marginTop: '15px' }}>
          <thead>
            <tr style={{ borderBottom: '2px solid #ccc' }}>
              <th style={{ padding: '10px 0' }}>City</th>
              <th style={{ padding: '10px 0' }}>Temperature</th>
              <th style={{ padding: '10px 0' }}>Description</th>
              <th style={{ padding: '10px 0' }}>Timestamp</th>
              <th style={{ padding: '10px 0' }}>Requester</th>
            </tr>
          </thead>
          <tbody>
            {data.weatherReports.map((report) => (
              <tr key={report.id} style={{ borderBottom: '1px solid #eee' }}>
                <td style={{ padding: '10px 0' }}>{report.city}</td>
                <td style={{ padding: '10px 0' }}>{report.temperature.toString()}</td>
                <td style={{ padding: '10px 0' }}>{report.description}</td>
                <td style={{ padding: '10px 0' }}>{new Date(report.timestamp * 1000).toLocaleString()}</td>
                <td style={{ padding: '10px 0' }}>
                  {report.requester.substring(0, 6)}...{report.requester.substring(report.requester.length - 4)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}

export default WeatherReportsList;
