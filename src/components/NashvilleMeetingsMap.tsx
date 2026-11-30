import React, { useState } from 'react';
import {
  APIProvider,
  AdvancedMarker,
  InfoWindow,
  Map as GoogleMap,
  Pin,
} from '@vis.gl/react-google-maps';
import { useAuth } from '../context/AuthContext';
import { DRY_GROUND_HOUSES } from '../data/nashvilleHandbookData';
import type { MeetingRecord } from '../utils/recoveryLogic';
import { isSafeExternalUrl } from '../utils/recoveryLogic';

interface NashvilleMeetingsMapProps {
  meetings: MeetingRecord[];
  selectedMeetingId?: string | null;
  onSelectMeeting?: (meeting: MeetingRecord) => void;
  heightClass?: string;
}

const DEFAULT_CENTER = { lat: 36.098, lng: -86.728 };

const FELLOWSHIP_PIN_STYLES: Record<
  MeetingRecord['fellowship'],
  { bg: string; border: string; glyph: string }
> = {
  AA: { bg: '#2563EB', border: '#1E40AF', glyph: '#FFFFFF' },
  NA: { bg: '#059669', border: '#065F46', glyph: '#FFFFFF' },
  CA: { bg: '#D97706', border: '#92400E', glyph: '#FFFFFF' },
  'Al-Anon': { bg: '#7C3AED', border: '#5B21B6', glyph: '#FFFFFF' },
};

export const NashvilleMeetingsMap: React.FC<NashvilleMeetingsMapProps> = ({
  meetings,
  selectedMeetingId,
  onSelectMeeting,
  heightClass = 'h-56',
}) => {
  const { googleMapsApiKey } = useAuth();
  const [activeHouseId, setActiveHouseId] = useState<string | null>(null);
  const [activeMeeting, setActiveMeeting] = useState<MeetingRecord | null>(null);

  const selectedHouse = DRY_GROUND_HOUSES.find((h) => h.id === activeHouseId) ?? null;
  const highlightedMeeting =
    activeMeeting ?? meetings.find((m) => m.id === selectedMeetingId) ?? null;

  if (!googleMapsApiKey) {
    return (
      <div
        className={`w-full ${heightClass} bg-slate-900 flex flex-col items-center justify-center p-4 text-center`}
      >
        <p className="text-xs font-semibold text-slate-200">
          Interactive Google Map is initializing...
        </p>
        <p className="text-[11px] text-slate-400 mt-1 max-w-[260px]">
          Showing {meetings.length} verified Nashville recovery meetings near Creekside, Whitaker,
          and Benzing Houses.
        </p>
      </div>
    );
  }

  return (
    <div className={`w-full ${heightClass} relative bg-slate-900`}>
      <APIProvider apiKey={googleMapsApiKey} libraries={['marker']}>
        <GoogleMap
          style={{ width: '100%', height: '100%' }}
          defaultCenter={DEFAULT_CENTER}
          defaultZoom={11}
          mapId="DEMO_MAP_ID"
          internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
          gestureHandling="greedy"
          disableDefaultUI={false}
          streetViewControl={false}
          mapTypeControl={false}
          onClick={() => {
            setActiveHouseId(null);
            setActiveMeeting(null);
          }}
        >
          {/* Dry Ground Recovery Houses */}
          {DRY_GROUND_HOUSES.map((house) => (
            <AdvancedMarker
              key={house.id}
              position={{ lat: house.lat, lng: house.lng }}
              title={`${house.name} (${house.address})`}
              onClick={() => {
                setActiveMeeting(null);
                setActiveHouseId(house.id);
              }}
            >
              <Pin
                background="#0F352B"
                borderColor="#D1FAE5"
                glyphColor="#6EE7B7"
                scale={0.95}
              />
            </AdvancedMarker>
          ))}

          {/* Verified Nashville AA / NA / CA / Al-Anon Meetings */}
          {meetings.map((meeting) => {
            const palette = FELLOWSHIP_PIN_STYLES[meeting.fellowship];
            return (
              <AdvancedMarker
                key={meeting.id}
                position={{ lat: meeting.lat, lng: meeting.lng }}
                title={`${meeting.name} — ${meeting.time}`}
                onClick={() => {
                  setActiveHouseId(null);
                  setActiveMeeting(meeting);
                  onSelectMeeting?.(meeting);
                }}
              >
                <Pin
                  background={palette.bg}
                  borderColor={palette.border}
                  glyphColor={palette.glyph}
                  scale={selectedMeetingId === meeting.id ? 1.15 : 0.9}
                />
              </AdvancedMarker>
            );
          })}

          {selectedHouse && (
            <InfoWindow
              position={{ lat: selectedHouse.lat, lng: selectedHouse.lng }}
              onCloseClick={() => setActiveHouseId(null)}
            >
              <div className="text-slate-900 p-1 max-w-[210px]">
                <p className="text-xs font-bold text-emerald-900">{selectedHouse.name}</p>
                <p className="text-[11px] text-slate-600 mt-0.5">
                  {selectedHouse.address}, {selectedHouse.cityStateZip}
                </p>
                <p className="text-[10px] font-semibold text-emerald-700 mt-1">
                  House Manager: {selectedHouse.manager}
                </p>
              </div>
            </InfoWindow>
          )}

          {highlightedMeeting && (
            <InfoWindow
              position={{ lat: highlightedMeeting.lat, lng: highlightedMeeting.lng }}
              onCloseClick={() => setActiveMeeting(null)}
            >
              <div className="text-slate-900 p-1 max-w-[220px]">
                <p className="text-xs font-bold text-slate-900">{highlightedMeeting.name}</p>
                <p className="text-[11px] font-semibold text-emerald-700 mt-0.5">
                  {highlightedMeeting.time} • {highlightedMeeting.format}
                </p>
                <p className="text-[11px] text-slate-600 mt-0.5">{highlightedMeeting.address}</p>
                {isSafeExternalUrl(highlightedMeeting.sourceUrl) && (
                  <a
                    href={highlightedMeeting.sourceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-block mt-1.5 text-[11px] font-bold text-blue-700 underline"
                  >
                    Official Schedule Source
                  </a>
                )}
              </div>
            </InfoWindow>
          )}
        </GoogleMap>
      </APIProvider>
    </div>
  );
};
