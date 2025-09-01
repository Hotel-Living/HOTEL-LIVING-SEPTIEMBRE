import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Navbar } from '@/components/Navbar';
import { HotelStarfield } from '@/components/hotels/HotelStarfield';
import { SEOMetadata } from '@/components/SEOMetadata';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { useTranslation } from '@/hooks/useTranslation';
import { isLovableDevelopmentMode } from '@/utils/dashboardSecurity';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { 
  Copy, 
  Edit, 
  Plus, 
  MessageCircle, 
  ExternalLink, 
  Trash2,
  Save,
  X,
  Users,
  DollarSign,
  Share2,
  Settings,
  HelpCircle,
  LogOut
} from 'lucide-react';

interface InvitedPerson {
  id: string;
  name: string;
  status: 'pending' | 'confirmed';
  comment?: string;
}

export default function DashboardLeaderLiving() {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [invitedPeople, setInvitedPeople] = useState<InvitedPerson[]>([]);
  const [editingProfile, setEditingProfile] = useState(false);
  const [showAddPerson, setShowAddPerson] = useState(false);
  const [showCreateGroup, setShowCreateGroup] = useState(false);
  const [showSupportForm, setShowSupportForm] = useState(false);
  const [newPerson, setNewPerson] = useState({ name: '', status: 'pending', comment: '' });
  const [profileForm, setProfileForm] = useState({
    name: '',
    languages: '',
    bio: '',
    affinity: ''
  });
  const [groupForm, setGroupForm] = useState({
    name: '',
    affinity: '',
    hotel: ''
  });
  const [supportForm, setSupportForm] = useState({
    name: '',
    email: '',
    message: ''
  });
  
  const navigate = useNavigate();
  const { t } = useTranslation();

  // Generate mock leader code (in real app, this would come from database)
  const leaderCode = `FR${Math.floor(Math.random() * 9000) + 1000}`;

  useEffect(() => {
    const checkAuth = async () => {
      try {
        // Developer bypass: Allow unrestricted access in Lovable environment
        if (isLovableDevelopmentMode()) {
          console.log('DashboardLeaderLiving: Developer override active, granting access');
          setUser({ id: 'dev-user', email: 'developer@lovable.app' });
          setProfile({ 
            id: 'dev-user', 
            first_name: 'Developer', 
            last_name: 'User',
            email: 'developer@lovable.app' 
          });
          setProfileForm({
            name: 'Developer User',
            languages: 'English, Spanish',
            bio: 'Lovable developer account',
            affinity: 'Development & Testing'
          });
          setIsLoading(false);
          return;
        }

        const { data: { session } } = await supabase.auth.getSession();
        
        if (!session?.user) {
          navigate('/login/leaderliving');
          return;
        }

        setUser(session.user);

        // Check if user has leaderliving role
        const { data: userRoles } = await supabase
          .from('user_roles')
          .select('role')
          .eq('user_id', session.user.id)
          .eq('role', 'leaderliving');

        if (!userRoles || userRoles.length === 0) {
          toast.error('Access denied. This account is not registered as Líder Living.');
          await supabase.auth.signOut();
          navigate('/login/leaderliving');
          return;
        }

        // Get user profile
        const { data: profileData } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', session.user.id)
          .maybeSingle();

        setProfile(profileData);
        if (profileData) {
          setProfileForm({
            name: `${profileData.first_name || ''} ${profileData.last_name || ''}`.trim(),
            languages: '',
            bio: '',
            affinity: ''
          });
        }
      } catch (error) {
        console.error('Auth check error:', error);
        navigate('/login/leaderliving');
      } finally {
        setIsLoading(false);
      }
    };

    checkAuth();

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (event, session) => {
        if (!session?.user) {
          navigate('/login/leaderliving');
        }
      }
    );

    return () => subscription.unsubscribe();
  }, [navigate]);

  const handleSignOut = async () => {
    try {
      await supabase.auth.signOut();
      navigate('/');
      toast.success(t('actions.logOut'));
    } catch (error) {
      console.error('Sign out error:', error);
      toast.error('Error signing out');
    }
  };

  const copyToClipboard = async (text: string, message: string) => {
    try {
      await navigator.clipboard.writeText(text);
      toast.success(message);
    } catch (error) {
      console.error('Failed to copy:', error);
    }
  };

  const handleCopyCode = () => {
    copyToClipboard(leaderCode, t('notifications.codeCopied'));
  };

  const handleInvitePeople = () => {
    const message = t('quickActions.inviteMessage', { code: leaderCode });
    copyToClipboard(message, t('notifications.inviteMessageCopied'));
  };

  const handleAddPerson = () => {
    if (newPerson.name.trim()) {
      const person: InvitedPerson = {
        id: Date.now().toString(),
        name: newPerson.name,
        status: newPerson.status as 'pending' | 'confirmed',
        comment: newPerson.comment
      };
      setInvitedPeople([...invitedPeople, person]);
      setNewPerson({ name: '', status: 'pending', comment: '' });
      setShowAddPerson(false);
      toast.success(t('notifications.personAdded'));
    }
  };

  const handleDeletePerson = (id: string) => {
    setInvitedPeople(invitedPeople.filter(p => p.id !== id));
    toast.success(t('notifications.personDeleted'));
  };

  const handleSaveProfile = () => {
    setEditingProfile(false);
    toast.success(t('notifications.profileUpdated'));
  };

  const handleCreateGroup = () => {
    setShowCreateGroup(false);
    setGroupForm({ name: '', affinity: '', hotel: '' });
    toast.success(t('notifications.groupCreated'));
  };

  const handleSendSupport = () => {
    setShowSupportForm(false);
    setSupportForm({ name: '', email: '', message: '' });
    toast.success(t('notifications.supportMessageSent'));
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading your dashboard...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  return (
    <div className="min-h-screen flex flex-col">
      <SEOMetadata 
        title="Panel Líder Living | Hotel-Living"
        description="Manage your Líder Living groups, track commissions and build your community."
        url={typeof window !== 'undefined' ? window.location.href : "https://hotel-living.com/dashboard/leaderliving"}
      />
      
      <HotelStarfield />
      <Navbar />
      
      <main className="flex-1 pt-16">
        <div className="container max-w-6xl mx-auto px-4 py-8">
          <div className="bg-[#630297]/90 backdrop-blur-sm rounded-lg p-8 text-white shadow-[0_0_60px_rgba(0,200,255,0.8)]">
            
            {/* Header */}
            <div className="flex justify-between items-center mb-8">
              <h1 className="text-3xl font-bold">Panel Líder Living</h1>
              <Button
                variant="outline"
                onClick={handleSignOut}
                className="bg-white/20 border-white/30 text-white hover:bg-white/30"
              >
                <LogOut className="w-4 h-4 mr-2" />
                Cerrar sesión
              </Button>
            </div>

            {/* SECTION A - Welcome & Personal Code */}
            <div className="bg-[#7E26A6] rounded-lg p-6 mb-8">
              <h2 className="text-2xl font-bold mb-4">🎉 ¿Estás preparado para una nueva vida?</h2>
              <p className="text-white/90 mb-6 leading-relaxed">
                Puedes comenzar a vivir en hoteles, organizar estancias con personas afines y generar ingresos solo por compartir tu estilo de vida. El límite lo marcas tú. Viaja, crea tu grupo, comparte tu energía y transforma tu forma de vivir.
              </p>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="text-sm font-medium mb-2 block">Código personal</label>
                  <div className="flex gap-2">
                    <Input
                      value={leaderCode}
                      readOnly
                      className="bg-white/20 border-white/30 text-white font-mono text-lg"
                    />
                    <Button
                      onClick={handleCopyCode}
                      variant="outline"
                      className="bg-white/20 border-white/30 text-white hover:bg-white/30"
                    >
                      <Copy className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
                <div>
                  <Button
                    onClick={handleCopyCode}
                    className="w-full bg-white/20 hover:bg-white/30 border border-white/30"
                  >
                    Copiar mi código
                  </Button>
                </div>
              </div>
              
              <p className="text-white/80 text-sm mt-4">
                Comparte este código con las personas que invites. Activa sus beneficios especiales y tus bonificaciones.
              </p>
            </div>

            {/* SECTION B - Mi Grupo */}
            <div className="bg-white/10 rounded-lg p-6 mb-8">
              <h2 className="text-2xl font-bold mb-6">{t('myGroup.title')}</h2>
              
              {/* Group Summary */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                <div className="bg-white/10 rounded-lg p-4">
                  <h3 className="font-semibold mb-2">{t('myGroup.groupSummary.title')}</h3>
                  <div className="space-y-2 text-sm">
                    <div>
                      <span className="text-white/70">{t('myGroup.groupSummary.linkedHotel')}: </span>
                      <span className="text-white/90">{t('myGroup.groupSummary.noHotel')}</span>
                    </div>
                    <div>
                      <span className="text-white/70">{t('myGroup.groupSummary.affinity')}: </span>
                      <span className="text-white/90">{t('myGroup.groupSummary.noAffinity')}</span>
                    </div>
                  </div>
                </div>
                
                <div className="bg-white/10 rounded-lg p-4">
                  <h3 className="font-semibold mb-2">{t('myGroup.accumulatedBonuses.title')}</h3>
                  <div className="text-2xl font-bold text-green-400">USD $0.00</div>
                  <div className="text-sm text-white/70">{t('myGroup.accumulatedBonuses.total')}</div>
                </div>
              </div>

              {/* Invited People */}
              <div className="mb-8">
                <div className="flex justify-between items-center mb-4">
                  <h3 className="text-xl font-semibold">{t('myGroup.invitedPeople.title')}</h3>
                  <Button
                    onClick={() => setShowAddPerson(true)}
                    variant="outline"
                    size="sm"
                    className="bg-white/20 border-white/30 text-white hover:bg-white/30"
                  >
                    <Plus className="w-4 h-4 mr-2" />
                    {t('myGroup.invitedPeople.addPerson')}
                  </Button>
                </div>
                
                {showAddPerson && (
                  <div className="bg-white/10 rounded-lg p-4 mb-4">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                      <Input
                        placeholder={t('myGroup.invitedPeople.name')}
                        value={newPerson.name}
                        onChange={(e) => setNewPerson({...newPerson, name: e.target.value})}
                        className="bg-white/20 border-white/30 text-white placeholder:text-white/60"
                      />
                      <select
                        value={newPerson.status}
                        onChange={(e) => setNewPerson({...newPerson, status: e.target.value})}
                        className="bg-white/20 border border-white/30 rounded-md px-3 py-2 text-white"
                      >
                        <option value="pending">{t('myGroup.invitedPeople.pending')}</option>
                        <option value="confirmed">{t('myGroup.invitedPeople.confirmed')}</option>
                      </select>
                      <Input
                        placeholder={t('myGroup.invitedPeople.comment')}
                        value={newPerson.comment}
                        onChange={(e) => setNewPerson({...newPerson, comment: e.target.value})}
                        className="bg-white/20 border-white/30 text-white placeholder:text-white/60"
                      />
                    </div>
                    <div className="flex gap-2">
                      <Button onClick={handleAddPerson} size="sm">
                        <Save className="w-4 h-4 mr-2" />
                        {t('myGroup.invitedPeople.save')}
                      </Button>
                      <Button
                        variant="outline"
                        onClick={() => setShowAddPerson(false)}
                        size="sm"
                        className="bg-white/20 border-white/30 text-white hover:bg-white/30"
                      >
                        <X className="w-4 h-4 mr-2" />
                        {t('myGroup.invitedPeople.cancel')}
                      </Button>
                    </div>
                  </div>
                )}
                
                <div className="overflow-x-auto">
                  <table className="w-full bg-white/10 rounded-lg overflow-hidden">
                    <thead className="bg-white/20">
                      <tr>
                        <th className="px-4 py-3 text-left">{t('myGroup.invitedPeople.name')}</th>
                        <th className="px-4 py-3 text-left">{t('myGroup.invitedPeople.status')}</th>
                        <th className="px-4 py-3 text-left">{t('myGroup.invitedPeople.comment')}</th>
                        <th className="px-4 py-3 text-left">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {invitedPeople.length === 0 ? (
                        <tr>
                          <td colSpan={4} className="px-4 py-8 text-center text-white/60">
                            No people invited yet
                          </td>
                        </tr>
                      ) : (
                        invitedPeople.map(person => (
                          <tr key={person.id} className="border-t border-white/10">
                            <td className="px-4 py-3">{person.name}</td>
                            <td className="px-4 py-3">
                              <span className={`px-2 py-1 rounded-full text-xs ${
                                person.status === 'confirmed' 
                                  ? 'bg-green-500/20 text-green-300' 
                                  : 'bg-yellow-500/20 text-yellow-300'
                              }`}>
                                 {person.status === 'confirmed' 
                                   ? t('myGroup.invitedPeople.confirmed')
                                   : t('myGroup.invitedPeople.pending')
                                 }
                              </span>
                            </td>
                            <td className="px-4 py-3 text-white/80">{person.comment || '-'}</td>
                            <td className="px-4 py-3">
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => handleDeletePerson(person.id)}
                                className="bg-red-500/20 border-red-500/30 text-red-300 hover:bg-red-500/30"
                              >
                                <Trash2 className="w-4 h-4" />
                              </Button>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>

            {/* SECTION C - Leader Tools */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
              {/* Edit Profile */}
              <div className="bg-white/10 rounded-lg p-6">
                <h3 className="text-lg font-semibold mb-4 flex items-center">
                  <Settings className="w-5 h-5 mr-2" />
                  {t('leaderTools.editProfile.title')}
                </h3>
                
                {editingProfile ? (
                  <div className="space-y-4">
                    <Input
                      placeholder={t('leaderTools.editProfile.name')}
                      value={profileForm.name}
                      onChange={(e) => setProfileForm({...profileForm, name: e.target.value})}
                      className="bg-white/20 border-white/30 text-white placeholder:text-white/60"
                    />
                    <Input
                      placeholder={t('leaderTools.editProfile.languages')}
                      value={profileForm.languages}
                      onChange={(e) => setProfileForm({...profileForm, languages: e.target.value})}
                      className="bg-white/20 border-white/30 text-white placeholder:text-white/60"
                    />
                    <Textarea
                      placeholder={t('leaderTools.editProfile.bio')}
                      value={profileForm.bio}
                      onChange={(e) => setProfileForm({...profileForm, bio: e.target.value})}
                      className="bg-white/20 border-white/30 text-white placeholder:text-white/60"
                    />
                    <Input
                      placeholder={t('leaderTools.editProfile.affinity')}
                      value={profileForm.affinity}
                      onChange={(e) => setProfileForm({...profileForm, affinity: e.target.value})}
                      className="bg-white/20 border-white/30 text-white placeholder:text-white/60"
                    />
                    <div className="flex gap-2">
                      <Button onClick={handleSaveProfile} size="sm">
                        {t('leaderTools.editProfile.save')}
                      </Button>
                      <Button
                        variant="outline"
                        onClick={() => setEditingProfile(false)}
                        size="sm"
                        className="bg-white/20 border-white/30 text-white hover:bg-white/30"
                      >
                        {t('leaderTools.editProfile.cancel')}
                      </Button>
                    </div>
                  </div>
                ) : (
                  <div>
                    <p className="text-white/80 mb-4">
                      {profileForm.name || 'Complete your profile'}
                    </p>
                    <Button
                      onClick={() => setEditingProfile(true)}
                      variant="outline"
                      size="sm"
                      className="bg-white/20 border-white/30 text-white hover:bg-white/30"
                    >
                      <Edit className="w-4 h-4 mr-2" />
                      {t('myGroup.invitedPeople.edit')}
                    </Button>
                  </div>
                )}
              </div>

              {/* Create Group */}
              <div className="bg-white/10 rounded-lg p-6">
                <h3 className="text-lg font-semibold mb-4 flex items-center">
                  <Users className="w-5 h-5 mr-2" />
                  {t('leaderTools.createGroup.title')}
                </h3>
                
                {showCreateGroup ? (
                  <div className="space-y-4">
                    <Input
                      placeholder={t('leaderTools.createGroup.groupName')}
                      value={groupForm.name}
                      onChange={(e) => setGroupForm({...groupForm, name: e.target.value})}
                      className="bg-white/20 border-white/30 text-white placeholder:text-white/60"
                    />
                    <Input
                      placeholder={t('leaderTools.createGroup.affinity')}
                      value={groupForm.affinity}
                      onChange={(e) => setGroupForm({...groupForm, affinity: e.target.value})}
                      className="bg-white/20 border-white/30 text-white placeholder:text-white/60"
                    />
                    <select
                      value={groupForm.hotel}
                      onChange={(e) => setGroupForm({...groupForm, hotel: e.target.value})}
                      className="w-full bg-white/20 border border-white/30 rounded-md px-3 py-2 text-white"
                    >
                      <option value="">{t('leaderTools.createGroup.selectHotel')}</option>
                    </select>
                    <div className="flex gap-2">
                      <Button onClick={handleCreateGroup} size="sm">
                        {t('leaderTools.createGroup.saveProposal')}
                      </Button>
                      <Button
                        variant="outline"
                        onClick={() => setShowCreateGroup(false)}
                        size="sm"
                        className="bg-white/20 border-white/30 text-white hover:bg-white/30"
                      >
                        {t('leaderTools.editProfile.cancel')}
                      </Button>
                    </div>
                  </div>
                ) : (
                  <div>
                    <p className="text-white/80 mb-4">Create your first group</p>
                    <Button
                      onClick={() => setShowCreateGroup(true)}
                      variant="outline"
                      size="sm"
                      className="bg-white/20 border-white/30 text-white hover:bg-white/30"
                    >
                      <Plus className="w-4 h-4 mr-2" />
                      Create Group
                    </Button>
                  </div>
                )}
              </div>

              {/* Help & Support */}
              <div className="bg-white/10 rounded-lg p-6">
                <h3 className="text-lg font-semibold mb-4 flex items-center">
                  <HelpCircle className="w-5 h-5 mr-2" />
                  {t('leaderTools.helpSupport.title')}
                </h3>
                
                <div className="space-y-3">
                  <Button
                    variant="outline"
                    size="sm"
                    className="w-full bg-white/20 border-white/30 text-white hover:bg-white/30"
                  >
                    {t('leaderTools.helpSupport.faqs')}
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    className="w-full bg-white/20 border-white/30 text-white hover:bg-white/30"
                  >
                    <MessageCircle className="w-4 h-4 mr-2" />
                    {t('leaderTools.helpSupport.chatWithMaria')}
                  </Button>
                  <Button
                    onClick={() => setShowSupportForm(true)}
                    variant="outline"
                    size="sm"
                    className="w-full bg-white/20 border-white/30 text-white hover:bg-white/30"
                  >
                    {t('leaderTools.helpSupport.supportForm')}
                  </Button>
                </div>

                {showSupportForm && (
                  <div className="mt-4 space-y-3">
                    <Input
                      placeholder={t('leaderTools.helpSupport.yourName')}
                      value={supportForm.name}
                      onChange={(e) => setSupportForm({...supportForm, name: e.target.value})}
                      className="bg-white/20 border-white/30 text-white placeholder:text-white/60"
                    />
                    <Input
                      placeholder={t('leaderTools.helpSupport.yourEmail')}
                      value={supportForm.email}
                      onChange={(e) => setSupportForm({...supportForm, email: e.target.value})}
                      className="bg-white/20 border-white/30 text-white placeholder:text-white/60"
                    />
                    <Textarea
                      placeholder={t('leaderTools.helpSupport.message')}
                      value={supportForm.message}
                      onChange={(e) => setSupportForm({...supportForm, message: e.target.value})}
                      className="bg-white/20 border-white/30 text-white placeholder:text-white/60"
                    />
                    <Button onClick={handleSendSupport} size="sm" className="w-full">
                      {t('leaderTools.helpSupport.send')}
                    </Button>
                  </div>
                )}
              </div>
            </div>

            {/* SECTION D - Quick Actions */}
            <div className="bg-white/10 rounded-lg p-6 mb-8">
              <h2 className="text-xl font-bold mb-4">{t('quickActions.title')}</h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Button
                  onClick={handleInvitePeople}
                  className="bg-green-600 hover:bg-green-700 flex items-center justify-center"
                >
                  <Share2 className="w-5 h-5 mr-2" />
                  {t('quickActions.invitePeople')}
                </Button>
                <Button
                  variant="outline"
                  className="bg-white/20 border-white/30 text-white hover:bg-white/30"
                >
                  <ExternalLink className="w-5 h-5 mr-2" />
                  {t('quickActions.hotelLink')}
                </Button>
                <Button
                  variant="outline"
                  className="bg-white/20 border-white/30 text-white hover:bg-white/30"
                >
                  <ExternalLink className="w-5 h-5 mr-2" />
                  {t('quickActions.leaderProfile')}
                </Button>
              </div>
            </div>

            {/* Footer Message */}
            <div className="text-center bg-gradient-to-r from-green-400/20 to-blue-400/20 rounded-lg p-4">
              <p className="text-lg font-semibold">{t('footer.message')}</p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}