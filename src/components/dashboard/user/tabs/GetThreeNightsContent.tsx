
import React from 'react';
import { Gift } from 'lucide-react';
import ProgramDescription from './get-three-nights/ProgramDescription';
import ReferralForm from './get-three-nights/ReferralForm';

export default function GetThreeNightsContent() {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold mb-2">Get Three Free Nights</h2>
        <p className="text-gray-500 dark:text-gray-400">
          Earn free nights by referring hotels to Hotel-Living
        </p>
      </div>
      
      <div className="space-y-6">
        <ProgramDescription />
        <ReferralForm />
      </div>
    </div>
  );
}
