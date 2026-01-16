const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const path = require('path');

const app = express();
app.use(cors());
app.use(express.json());

// MongoDB connection
mongoose.connect('mongodb://127.0.0.1:27017/insa_system')
  .then(() => console.log('✅ MongoDB Connected'))
  .catch(err => console.log('❌ MongoDB Error:', err.message));

// ✅ CRITICAL: Clear mongoose model cache to force fresh schema compilation
console.log('🧹 Clearing mongoose model cache...');
delete mongoose.connection.models['Request'];
delete mongoose.connection.models['User'];

// Also clear from mongoose.models if it exists
if (mongoose.models.Request) delete mongoose.models.Request;
if (mongoose.models.User) delete mongoose.models.User;

// Welcome page
app.get('/', (req, res) => {
  res.send(`
    <html>
      <body style="font-family: Arial; padding: 20px;">
        <h1>INSA Workflow System Backend</h1>
        <p>✅ Server is running!</p>
        <h3>🚀 4-STEP WORKFLOW SYSTEM:</h3>
        <ol>
          <li><strong>STEP 1: Employee submits</strong> → Request appears in their dashboard (pending)</li>
          <li><strong>STEP 2: Own division approver</strong> → Request appears in approver's pending approval</li>
          <li><strong>STEP 3: Division approver decides</strong> → Forward to target division OR Reject</li>
          <li><strong>STEP 4: Target division</strong> → Final processing and completion</li>
        </ol>
        
        <h3>🏢 4 DIVISIONS:</h3>
        <ul>
          <li><strong>IT Department</strong>: Hannah (requester) → Selam (approver)</li>
          <li><strong>QA Department</strong>: Beza (requester) → Mark (approver)</li>
          <li><strong>Maintenance Department</strong>: Biniyam (requester) → Tizita (approver)</li>
          <li><strong>HR Department</strong>: Dagim (requester) → Demeke (approver)</li>
        </ul>
        
        <h3>🎯 CRITICAL FLOW FOR REQUESTERS:</h3>
        <ul>
          <li><strong>Hannah (IT)</strong>: Submit form → Shows in Recent Requests & All Requests</li>
          <li><strong>Beza (QA)</strong>: Submit form → Shows in Recent Requests & All Requests</li>
          <li><strong>Biniyam (Maintenance)</strong>: Submit form → Shows in Recent Requests & All Requests</li>
          <li><strong>Dagim (HR)</strong>: Submit form → Shows in Recent Requests & All Requests</li>
        </ul>
        
        <h3>📊 REQUESTER DASHBOARD STATUS:</h3>
        <ul>
          <li><strong>Recent Requests</strong>: All requests (pending, in-review, forwarded, completed, rejected)</li>
          <li><strong>Pending</strong>: Only "pending" status requests</li>
          <li><strong>In Review</strong>: Requests being reviewed by own division</li>
          <li><strong>Forwarded</strong>: Requests sent to other divisions</li>
          <li><strong>Completed</strong>: Finished requests</li>
          <li><strong>Rejected</strong>: Returned requests</li>
        </ul>
        
        <h3>🔗 API ENDPOINTS:</h3>
        <ul>
          <li><strong>POST /api/requests</strong>: Submit new request</li>
          <li><strong>POST /api/requests/my-queue</strong>: Get requester's requests (dashboard data)</li>
          <li><strong>GET /api/requests/requester/:email</strong>: Get all requests for a requester</li>
          <li><strong>GET /api/requests/my-requests/:email</strong>: Legacy endpoint</li>
          <li><strong>GET /api/requests/:id</strong>: Get single request details</li>
          <li><strong>POST /api/stats/dashboard</strong>: Get dashboard statistics</li>
          <li><strong>GET /api/users/:email</strong>: Get user by email</li>
        </ul>
      </body>
    </html>
  `);
});

// Health check
app.get('/health', (req, res) => {
  res.json({ 
    status: 'OK', 
    time: new Date().toISOString(),
    database: mongoose.connection.readyState === 1 ? 'Connected' : 'Disconnected'
  });
});

// ============ SCHEMAS ============
const userSchema = new mongoose.Schema({
  name: String,
  email: { type: String, unique: true },
  password: String,
  role: { type: String, enum: ['requester', 'approver', 'admin'] },
  division: { type: String, enum: ['IT', 'QA', 'MAINTENANCE', 'HR'] },
  department: String,
  createdAt: { type: Date, default: Date.now }
});

// UPDATED: Request schema with requester dashboard visibility
const requestSchema = new mongoose.Schema({
  // Form info
  formId: String,
  formName: String,
  formType: String,
  
  // Requester info
  requesterId: mongoose.Schema.Types.ObjectId,
  requesterName: String,
  requesterEmail: String,
  requesterDivision: String,
  requesterDepartment: String,
  
  // Form data
  formData: Object,
  priority: { type: String, enum: ['low', 'medium', 'high', 'urgent'], default: 'medium' },
  
  // WORKFLOW FIELDS
  currentDivision: String,      // Who has it NOW
  assignedToDivision: String,   // Where it's assigned (for processing)
  forwardedToDivision: String,  // Where it was forwarded to
  
  // Status
  status: { 
    type: String, 
    enum: [
      'pending',                      // Just submitted - appears in requester's dashboard
      'under-it-review',              // IT division reviewing
      'under-qa-review',              // QA division reviewing
      'under-maintenance-review',     // Maintenance reviewing
      'under-hr-review',              // HR reviewing
      'forwarded-to-it',              // Sent to IT for processing
      'forwarded-to-qa',              // Sent to QA for processing
      'forwarded-to-maintenance',     // Sent to Maintenance for processing
      'forwarded-to-hr',              // Sent to HR for processing
      'processing',                   // Target division is processing
      'completed',                    // Request completed
      'rejected',
      'cancelled'                     // Request rejected
    ],
    default: 'pending'
  },
  
  // Dashboard visibility
  visibleToRequester: { type: Boolean, default: true },
  visibleToApprover: { type: Boolean, default: false },
  
  // Request categorization for dashboard
  dashboardCategory: { 
    type: String, 
    enum: ['recent', 'pending', 'in-review', 'forwarded', 'completed', 'rejected'],
    default: 'recent'
  },
  
  // Approval history
  approvalHistory: [{
    division: String,           // Which division took action
    action: String,             // 'submitted', 'approved', 'forwarded', 'rejected', 'completed'
    comment: String,
    decidedBy: {
      id: { type: String, required: true }, // ✅ EXPLICIT TYPE DEFINITION
      name: String,
      role: String,
      division: String
    },
    targetDivision: String,     // Where it was sent (if forwarded)
    timestamp: { type: Date, default: Date.now }
  }],
  
  // Timestamps
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

const User = mongoose.model('User', userSchema);
const Request = mongoose.model('Request', requestSchema);

// ============ SAMPLE DATA INITIALIZATION ============
async function initData() {
  try {
    const count = await User.countDocuments();
    
    if (count === 0) {
      console.log('📝 Creating sample users for 4 divisions...');
      
      const users = [
        // ============ REQUESTERS ============
        {
          name: 'Hannah',
          email: 'hannah@insa.gov.et',
          password: '123',
          role: 'requester',
          division: 'IT',
          department: 'IT Department'
        },
        {
          name: 'Beza',
          email: 'beza@insa.gov.et',
          password: '123',
          role: 'requester',
          division: 'QA',
          department: 'QA Department'
        },
        {
          name: 'Biniyam',
          email: 'biniyam@insa.gov.et',
          password: '123',
          role: 'requester',
          division: 'MAINTENANCE',
          department: 'Maintenance Department'
        },
        {
          name: 'Dagim',
          email: 'dagim@insa.gov.et',
          password: '123',
          role: 'requester',
          division: 'HR',
          department: 'HR Department'
        },
        
        // ============ APPROVERS ============
        {
          name: 'Selam (IT Approver)',
          email: 'selam.it@insa.gov.et',
          password: '123',
          role: 'approver',
          division: 'IT',
          department: 'IT Department'
        },
        {
          name: 'Mark (QA Approver)',
          email: 'mark@insa.gov.et',
          password: '123',
          role: 'approver',
          division: 'QA',
          department: 'QA Department'
        },
        {
          name: 'Tizita (Maintenance Approver)',
          email: 'tizita@insa.gov.et',
          password: '123',
          role: 'approver',
          division: 'MAINTENANCE',
          department: 'Maintenance Department'
        },
        {
          name: 'Demeke (HR Approver)',
          email: 'demeke@insa.gov.et',
          password: '123',
          role: 'approver',
          division: 'HR',
          department: 'HR Department'
        },
        
        // ============ ADMIN ============
        {
          name: 'Nahom',
          email: 'nahom@insa.gov.et',
          password: '123',
          role: 'admin',
          division: 'HR',
          department: 'HR Department'
        }
      ];
      
      await User.insertMany(users);
      console.log('✅ Sample users created for 4 divisions');
      
      // Create sample requests
      await createSampleRequests();
    } else {
      console.log(`📊 Found ${count} existing users`);
      await addMissingUsers();
    }
  } catch (error) {
    console.log('Note:', error.message);
  }
}

async function addMissingUsers() {
  try {
    const users = [
      // Requesters
      { name: 'Hannah', email: 'hannah@insa.gov.et', password: '123', role: 'requester', division: 'IT', department: 'IT Department' },
      { name: 'Beza', email: 'beza@insa.gov.et', password: '123', role: 'requester', division: 'QA', department: 'QA Department' },
      { name: 'Biniyam', email: 'biniyam@insa.gov.et', password: '123', role: 'requester', division: 'MAINTENANCE', department: 'Maintenance Department' },
      { name: 'Dagim', email: 'dagim@insa.gov.et', password: '123', role: 'requester', division: 'HR', department: 'HR Department' },
      
      // Approvers
      { name: 'Selam (IT Approver)', email: 'selam.it@insa.gov.et', password: '123', role: 'approver', division: 'IT', department: 'IT Department' },
      { name: 'Mark (QA Approver)', email: 'mark@insa.gov.et', password: '123', role: 'approver', division: 'QA', department: 'QA Department' },
      { name: 'Tizita (Maintenance Approver)', email: 'tizita@insa.gov.et', password: '123', role: 'approver', division: 'MAINTENANCE', department: 'Maintenance Department' },
      { name: 'Demeke (HR Approver)', email: 'demeke@insa.gov.et', password: '123', role: 'approver', division: 'HR', department: 'HR Department' },
      
      // Admin
      { name: 'Nahom', email: 'nahom@insa.gov.et', password: '123', role: 'admin', division: 'HR', department: 'HR Department' }
    ];
    
    for (const userData of users) {
      const existing = await User.findOne({ email: userData.email });
      if (!existing) {
        await User.create(userData);
        console.log(`✅ Created user: ${userData.name} (${userData.role}, ${userData.division})`);
      }
    }
  } catch (error) {
    console.log('Error adding users:', error.message);
  }
}

async function createSampleRequests() {
  try {
    console.log('📝 Creating sample requests for testing...');
    
    const hannah = await User.findOne({ email: 'hannah@insa.gov.et' });
    const beza = await User.findOne({ email: 'beza@insa.gov.et' });
    const biniyam = await User.findOne({ email: 'biniyam@insa.gov.et' });
    const dagim = await User.findOne({ email: 'dagim@insa.gov.et' });
    
    const sampleRequests = [];
    
    if (hannah) {
      sampleRequests.push({
        formId: 'DOC_CREATION',
        formName: 'Document Creation Request',
        formType: 'document',
        formData: {
          documentType: 'Policy',
          title: 'New IT Security Policy',
          department: 'IT',
          priority: 'high'
        },
        priority: 'high',
        requesterId: hannah._id,
        requesterName: hannah.name,
        requesterEmail: hannah.email,
        requesterDivision: hannah.division,
        requesterDepartment: hannah.department,
        currentDivision: hannah.division,
        status: 'pending',
        dashboardCategory: 'pending',
        visibleToRequester: true,
        visibleToApprover: true,
        approvalHistory: [{
          division: hannah.division,
          action: 'submitted',
          comment: 'Request submitted',
          decidedBy: {
            id: String(hannah._id),
            name: hannah.name,
            role: hannah.role,
            division: hannah.division
          },
          timestamp: new Date()
        }]
      });
    }
    
    if (sampleRequests.length > 0) {
      await Request.insertMany(sampleRequests);
      console.log(`✅ Created ${sampleRequests.length} sample requests`);
    }
  } catch (error) {
    console.log('Note creating sample requests:', error.message);
  }
}

mongoose.connection.once('open', () => {
  console.log('🔗 MongoDB connection open');
  initData();
});

// ============ API ENDPOINTS ============

// Test endpoint
app.get('/api/test', (req, res) => {
  res.json({ 
    success: true, 
    message: 'API is working!',
    timestamp: new Date().toISOString()
  });
});

// ============ CRITICAL: SUBMIT NEW REQUEST ============
app.post('/api/requests', async (req, res) => {
  try {
    const { formId, formName, formType, formData, priority, user } = req.body;
    
    console.log('📥 Form submission from:', user.email, 'in', user.division, '-', user.name);
    
    const requester = await User.findOne({ email: user.email });
    if (!requester) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }
    
    // ✅ FIX: Set visibleToApprover to true for approvers in same division
    const request = await Request.create({
      formId,
      formName,
      formType,
      formData,
      priority: priority || 'medium',
      requesterId: requester._id,
      requesterName: requester.name,
      requesterEmail: requester.email,
      requesterDivision: requester.division,
      requesterDepartment: requester.department,
      currentDivision: requester.division,
      
      status: 'pending',
      dashboardCategory: 'pending',
      
      visibleToRequester: true,
      visibleToApprover: true, // ✅ FIX: Set to true so approvers can see it
      
      approvalHistory: [{
        division: requester.division,
        action: 'submitted',
        comment: 'Request submitted',
        decidedBy: {
          id: String(requester._id), // ✅ FIXED: Convert to string
          name: requester.name,
          role: requester.role,
          division: requester.division
        },
        timestamp: new Date()
      }]
    });
    
    console.log(`✅ Request created for ${requester.name} (${requester.division})`);
    console.log(`   • Status: ${request.status}`);
    console.log(`   • Visible to Approver: ${request.visibleToApprover}`);
    console.log(`   • Form: ${request.formName}`);
    console.log(`   • Priority: ${request.priority}`);
    
    res.json({ 
      success: true, 
      message: `Request submitted successfully! It will appear in your dashboard.`,
      data: request 
    });
    
  } catch (error) {
    console.error('❌ Error creating request:', error.message);
    res.status(500).json({ success: false, message: error.message });
  }
});

// ============ CRITICAL: GET REQUESTER DASHBOARD DATA ============
// This endpoint returns requests for the requester dashboard
app.post('/api/requests/my-queue', async (req, res) => {
  try {
    const { userId, userRole, userDivision, userEmail, tab = 'dashboard' } = req.body;
    
    console.log(`🚪 ${userRole} ${userEmail} (${userDivision}) loading ${tab}...`);
    
    let query = {};
    let requests = [];
    
    // REQUESTER: See their own requests
    if (userRole === 'requester') {
      const user = await User.findOne({ email: userEmail });
      if (!user) {
        return res.json({ success: false, message: 'User not found', data: [] });
      }
      
      console.log(`👤 ${user.name} (${user.division}) fetching ${tab} requests`);
      
      // Base query: All requests by this requester that are visible to them
      query.requesterId = user._id;
      query.visibleToRequester = true;
      
      // For different tabs in dashboard
      if (tab === 'dashboard' || tab === 'recent' || tab === 'all') {
        // Dashboard/Recent: Show all requests (all statuses)
        // No additional filtering needed
      } else if (tab === 'pending') {
        // Only pending requests
        query.status = 'pending';
      } else if (tab === 'in-review') {
        // Requests being reviewed by own division
        query.status = { $regex: `^under-${user.division.toLowerCase()}-review$` };
      } else if (tab === 'forwarded') {
        // Requests forwarded to other divisions
        query.status = { $regex: '^forwarded-' };
      } else if (tab === 'completed') {
        // Completed requests
        query.status = 'completed';
      } else if (tab === 'rejected') {
        // Rejected requests
        query.status = 'rejected';
      }
      
      requests = await Request.find(query)
        .sort({ createdAt: -1, priority: -1 })
        .limit(100);
      
      console.log(`📄 Found ${requests.length} requests for ${user.name}`);
      
    } else if (userRole === 'approver') {
      console.log(`👔 ${userDivision} approver (${userEmail}) fetching ${tab} requests`);
      
      // ✅✅✅ UPDATED FIX: Target division should see forwarded requests
      if (tab === 'pending-approval' || tab === 'dashboard') {
        // Show:
        // 1. Requests FROM approver's division that are pending/under-review
        // 2. Requests FORWARDED TO approver's division that are not yet activated
        query = {
          $or: [
            // Original requests from approver's division
            {
              requesterDivision: userDivision,
              $or: [
                { status: 'pending' },
                { status: { $regex: `^under-${userDivision.toLowerCase()}-review$` } }
              ]
            },
            // Requests forwarded TO approver's division (waiting to be activated)
            {
              currentDivision: userDivision,
              status: `forwarded-to-${userDivision.toLowerCase()}`,
              visibleToApprover: true
            }
          ]
        };
        
      } else if (tab === 'my-queue' || tab === 'all-requests') {
        // All requests:
        // 1. FROM approver's division (regardless of status)
        // 2. CURRENTLY assigned to approver's division
        query = {
          $or: [
            { requesterDivision: userDivision },
            { currentDivision: userDivision }
          ]
        };
        
      } else if (tab === 'forwarded') {
        // Requests forwarded FROM or TO approver's division
        query = {
          $or: [
            { requesterDivision: userDivision, status: { $regex: '^forwarded-' } },
            { currentDivision: userDivision, status: { $regex: '^forwarded-' } }
          ]
        };
        
      } else if (tab === 'completed') {
        // Requests completed that were FROM or handled BY approver's division
        query = {
          $or: [
            { requesterDivision: userDivision, status: 'completed' },
            { currentDivision: userDivision, status: 'completed' }
          ]
        };
        
      } else if (tab === 'report') {
        // For report tab: show all requests (empty query)
        query = {};
      }
      
      requests = await Request.find(query)
        .sort({ createdAt: -1, priority: -1 })
        .limit(100);
      
      console.log(`👔 ${userDivision} approver sees ${requests.length} requests for tab: ${tab}`);
      
      // Debug: Log the query being used
      console.log('🔍 Query used:', JSON.stringify(query, null, 2));
      
      if (requests.length > 0) {
        console.log('📋 Sample requests found:');
        requests.slice(0, 3).forEach(req => {
          console.log(`   - ${req._id.toString().substr(-6)}: ${req.formName} (${req.status})`);
          console.log(`     From: ${req.requesterDivision}, Current: ${req.currentDivision}, Visible: ${req.visibleToApprover}`);
        });
      }
    }
    
    res.json({
      success: true,
      data: requests,
      count: requests.length
    });
    
  } catch (error) {
    console.error('❌ Error fetching queue:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// ============ GET ALL REQUESTS FOR A REQUESTER (BY EMAIL) ============
// This endpoint is for the "All Requests" sidebar
app.get('/api/requests/requester/:email', async (req, res) => {
  try {
    const { email } = req.params;
    
    console.log(`📋 Fetching ALL requests for requester: ${email}`);
    
    const user = await User.findOne({ email: email });
    if (!user) {
      return res.json({ success: false, message: 'User not found', data: [] });
    }
    
    const requests = await Request.find({ 
      requesterId: user._id,
      visibleToRequester: true 
    })
    .sort({ createdAt: -1 })
    .limit(200);
    
    console.log(`✅ Found ${requests.length} total requests for ${user.name}`);
    
    // Categorize requests for dashboard
    const categorized = {
      recent: requests.slice(0, 10), // Recent 10 for dashboard
      pending: requests.filter(r => r.status === 'pending'),
      inReview: requests.filter(r => r.status.includes('under-')),
      forwarded: requests.filter(r => r.status.includes('forwarded-')),
      completed: requests.filter(r => r.status === 'completed'),
      rejected: requests.filter(r => r.status === 'rejected'),
      all: requests
    };
    
    res.json({
      success: true,
      data: requests,
      categorized: categorized,
      count: requests.length,
      stats: {
        pending: categorized.pending.length,
        inReview: categorized.inReview.length,
        forwarded: categorized.forwarded.length,
        completed: categorized.completed.length,
        rejected: categorized.rejected.length,
        total: requests.length
      }
    });
  } catch (error) {
    console.error('❌ Error fetching requester requests:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// Legacy endpoint for compatibility
app.get('/api/requests/my-requests/:requesterEmail', async (req, res) => {
  try {
    const { requesterEmail } = req.params;
    
    console.log(`📋 [Legacy] Fetching requests for: ${requesterEmail}`);
    
    const user = await User.findOne({ email: requesterEmail });
    if (!user) {
      return res.json({ success: true, data: [], count: 0 });
    }
    
    const requests = await Request.find({ 
      requesterId: user._id,
      visibleToRequester: true 
    }).sort({ createdAt: -1 });
    
    res.json({
      success: true,
      data: requests,
      count: requests.length
    });
  } catch (error) {
    console.error('Error in legacy endpoint:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// ============ GET SINGLE REQUEST ============
app.get('/api/requests/:id', async (req, res) => {
  try {
    const request = await Request.findById(req.params.id);
    if (!request) {
      return res.status(404).json({ success: false, message: 'Request not found' });
    }
    res.json({ success: true, data: request });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// ============ DASHBOARD STATISTICS ============
app.post('/api/stats/dashboard', async (req, res) => {
  try {
    const { userEmail } = req.body;
    
    console.log(`📊 Fetching dashboard stats for: ${userEmail}`);
    
    const user = await User.findOne({ email: userEmail });
    if (!user) {
      return res.json({ success: false, message: 'User not found' });
    }
    
    const allRequests = await Request.find({ 
      requesterId: user._id,
      visibleToRequester: true 
    });
    
    const stats = {
      total: allRequests.length,
      pending: allRequests.filter(r => r.status === 'pending').length,
      inReview: allRequests.filter(r => r.status.includes('under-')).length,
      forwarded: allRequests.filter(r => r.status.includes('forwarded-')).length,
      completed: allRequests.filter(r => r.status === 'completed').length,
      rejected: allRequests.filter(r => r.status === 'rejected').length,
      recentCount: Math.min(10, allRequests.length)
    };
    
    // Get recent requests (last 10)
    const recentRequests = await Request.find({ 
      requesterId: user._id,
      visibleToRequester: true 
    })
    .sort({ createdAt: -1 })
    .limit(10);
    
    res.json({
      success: true,
      data: {
        stats,
        recentRequests,
        user: {
          name: user.name,
          division: user.division,
          department: user.department,
          role: user.role
        }
      }
    });
    
  } catch (error) {
    console.error('Error fetching stats:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// ============ GET USER BY EMAIL ============
app.get('/api/users/:email', async (req, res) => {
  try {
    const { email } = req.params;
    const user = await User.findOne({ email: email }).select('-password');
    
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }
    
    res.json({
      success: true,
      data: user
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// ============ ACTIVATE REQUEST FOR APPROVER ============
app.post('/api/requests/:id/activate', async (req, res) => {
  try {
    const { id } = req.params;
    const { approver } = req.body;
    
    console.log(`🔓 Approver ${approver.name} activating request ${id}`);
    console.log('📋 Approver details:', {
      id: approver.id,
      idType: typeof approver.id,
      name: approver.name,
      division: approver.division
    });
    
    // Get the request first
    const request = await Request.findById(id);
    if (!request) {
      return res.status(404).json({ 
        success: false, 
        message: 'Request not found' 
      });
    }
    
    console.log('📋 Request found:', {
      id: request._id,
      status: request.status,
      requesterDivision: request.requesterDivision,
      currentDivision: request.currentDivision
    });
    
    // ✅ UPDATED: Allow activation if:
    // 1. Request is from approver's division (original request)
    // 2. OR Request was forwarded to approver's division
    const canActivate = 
      request.requesterDivision === approver.division ||
      (request.currentDivision === approver.division && request.status === `forwarded-to-${approver.division.toLowerCase()}`);
    
    if (!canActivate) {
      return res.status(403).json({ 
        success: false, 
        message: `Cannot activate request. This request is from ${request.requesterDivision} division, currently in ${request.currentDivision}, but you are ${approver.division} approver.` 
      });
    }
    
    // Change status to under division review
    const reviewStatus = `under-${approver.division.toLowerCase()}-review`;
    
    console.log(`🔄 Setting status to: ${reviewStatus}`);
    
    // Create the approval history entry FIRST
    const approvalEntry = {
      division: approver.division,
      action: 'activated',
      comment: 'Request activated for division review',
      decidedBy: {
        id: String(approver.id || 'unknown'), // ✅ CRITICAL: Ensure it's a string
        name: approver.name,
        role: approver.role,
        division: approver.division
      },
      timestamp: new Date()
    };
    
    console.log('📝 Approval entry:', JSON.stringify(approvalEntry, null, 2));
    
    // Update the request
    request.status = reviewStatus;
    request.currentDivision = approver.division;
    request.visibleToApprover = true;
    request.dashboardCategory = 'in-review';
    request.approvalHistory.push(approvalEntry);
    request.updatedAt = new Date();
    
    console.log('💾 Saving request...');
    
    // ✅ TRY BOTH METHODS:
    try {
      // First try: Save with validation disabled
      await request.save({ validateBeforeSave: false });
      console.log('✅ Saved with validateBeforeSave: false');
    } catch (saveError) {
      console.error('❌ Save error:', saveError.message);
      
      // Second try: Use direct MongoDB update
      const db = mongoose.connection.db;
      await db.collection('requests').updateOne(
        { _id: new mongoose.Types.ObjectId(id) },
        {
          $set: {
            status: reviewStatus,
            currentDivision: approver.division,
            visibleToApprover: true,
            dashboardCategory: 'in-review',
            updatedAt: new Date()
          },
          $push: {
            approvalHistory: approvalEntry
          }
        }
      );
      console.log('✅ Saved with direct MongoDB update');
    }
    
    // Fetch the updated request
    const updatedRequest = await Request.findById(id);
    
    console.log(`✅ Request activated for ${approver.division} review`);
    
    res.json({
      success: true,
      message: `Request activated for ${approver.division} review`,
      data: updatedRequest
    });
    
  } catch (error) {
    console.error('❌ Error activating request:', error.message);
    console.error('Stack trace:', error.stack);
    
    res.status(500).json({ 
      success: false, 
      message: `Activation failed: ${error.message}`,
      errorDetails: error.toString()
    });
  }
});

// ============ REQUEST DECISION ENDPOINT (UPDATED FOR FORWARDING) ============
app.post('/api/requests/:id/decide', async (req, res) => {
  try {
    const { id } = req.params;
    const { action, comment, decidedBy, targetDivision } = req.body;
    
    console.log(`📝 Decision on request ${id}: ${action} by ${decidedBy.name}`);
    console.log(`   • Target Division: ${targetDivision || 'N/A'}`);
    
    const request = await Request.findById(id);
    if (!request) {
      return res.status(404).json({ success: false, message: 'Request not found' });
    }
    
    // FIX: Ensure decidedBy.id is a string
    const approvalData = {
      division: decidedBy.division,
      action: action,
      comment: comment || (action === 'reject' ? 'Cancelled by requester' : ''),
      decidedBy: {
        id: String(decidedBy.id),
        name: decidedBy.name,
        role: decidedBy.role,
        division: decidedBy.division
      },
      targetDivision: targetDivision || null,
      timestamp: new Date()
    };
    
    // Add to approval history
    request.approvalHistory.push(approvalData);
    
    // ✅ UPDATED: Handle 'cancel' action
    if (action === 'reject' || action === 'cancel') {
      const status = action === 'cancel' ? 'cancelled' : 'rejected';
      request.status = status;
      request.currentDivision = null;
      request.forwardedToDivision = null;
      request.assignedToDivision = null;
      request.visibleToApprover = false;
      request.dashboardCategory = status;
      
      console.log(`❌ Request ${id} marked as ${status}`);
      
    } else if (action === 'forward') {
      if (targetDivision) {
        const forwardStatus = `forwarded-to-${targetDivision.toLowerCase()}`;
        
        // ✅✅✅ CRITICAL FIX: Update the currentDivision to target division
        // This is what makes it appear in target division's queue
        request.status = forwardStatus;
        request.currentDivision = targetDivision; // ✅ THIS IS KEY!
        request.forwardedToDivision = targetDivision;
        request.assignedToDivision = targetDivision;
        request.visibleToApprover = true; // ✅ Make it visible to target division
        request.dashboardCategory = 'forwarded';
        
        console.log(`➡️ Request forwarded to ${targetDivision}`);
        console.log(`   • Status: ${forwardStatus}`);
        console.log(`   • Current Division: ${targetDivision}`);
        console.log(`   • Visible to Approver: true`);
        
      } else {
        return res.json({ 
          success: false, 
          message: 'Target division required for forwarding' 
        });
      }
    } else if (action === 'complete') {
      request.status = 'completed';
      request.currentDivision = null;
      request.forwardedToDivision = null;
      request.assignedToDivision = null;
      request.visibleToApprover = false;
      request.dashboardCategory = 'completed';
    }
    
    request.updatedAt = new Date();
    
    // Save without validation to avoid ObjectId errors
    await request.save({ validateBeforeSave: false });
    
    let message = '';
    if (action === 'reject') {
      message = `Request rejected successfully`;
    } else if (action === 'cancel') {
      message = `Request cancelled successfully`;
    } else if (action === 'forward') {
      message = `Request forwarded to ${targetDivision} division`;
    } else if (action === 'complete') {
      message = `Request completed by ${decidedBy.division} division`;
    }
    
    console.log(`✅ Decision applied: ${message}`);
    
    res.json({
      success: true,
      message: message,
      data: request
    });
    
  } catch (error) {
    console.error('Error deciding:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// ============ GET PENDING REQUESTS FOR APPROVER (NOT YET ACTIVATED) ============
app.post('/api/requests/pending-for-approver', async (req, res) => {
  try {
    const { userDivision, userEmail } = req.body;
    
    console.log(`👔 ${userDivision} approver (${userEmail}) fetching pending requests`);
    
    // ✅ UPDATED: Find requests that are:
    // 1. From approver's division AND pending (original requests)
    // 2. OR Forwarded to approver's division AND still in forwarded status
    const requests = await Request.find({
      $or: [
        // Original requests from this division
        {
          requesterDivision: userDivision,
          status: 'pending'
        },
        // Requests forwarded to this division
        {
          currentDivision: userDivision,
          status: `forwarded-to-${userDivision.toLowerCase()}`
        }
      ]
    })
    .sort({ createdAt: -1, priority: -1 })
    .limit(100);
    
    console.log(`📄 Found ${requests.length} pending/forwarded requests for ${userDivision} approver`);
    
    res.json({
      success: true,
      data: requests,
      count: requests.length
    });
    
  } catch (error) {
    console.error('Error fetching pending requests:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// ✅ ADD THIS: Emergency endpoint to fix schema in existing requests
app.post('/api/fix-approval-history', async (req, res) => {
  try {
    console.log('🔧 Fixing approvalHistory schema for existing requests...');
    
    // Get all requests with approvalHistory
    const requests = await Request.find({});
    let fixedCount = 0;
    
    for (const request of requests) {
      if (request.approvalHistory && request.approvalHistory.length > 0) {
        let needsFix = false;
        
        // Check each approvalHistory entry
        for (const entry of request.approvalHistory) {
          if (entry.decidedBy && entry.decidedBy.id) {
            // If id is not a string, convert it
            if (typeof entry.decidedBy.id !== 'string') {
              entry.decidedBy.id = String(entry.decidedBy.id);
              needsFix = true;
            }
          }
        }
        
        if (needsFix) {
          // Use direct update to bypass validation
          await Request.updateOne(
            { _id: request._id },
            { $set: { approvalHistory: request.approvalHistory } }
          );
          fixedCount++;
        }
      }
    }
    
    res.json({
      success: true,
      message: `Fixed ${fixedCount} requests. Schema should now accept strings for decidedBy.id.`,
      fixedCount
    });
    
  } catch (error) {
    console.error('Error fixing schema:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// ============ ADDITIONAL ENDPOINTS ============

// Get all users
app.get('/api/users', async (req, res) => {
  try {
    const users = await User.find().select('-password');
    res.json({ success: true, data: users });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Get approvers
app.get('/api/users/approvers', async (req, res) => {
  try {
    const approvers = await User.find({ role: 'approver' }).select('-password');
    res.json({ success: true, data: approvers });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Debug the schema to confirm the type
console.log('🔍 DEBUG: Checking schema type for approvalHistory.decidedBy.id...');
try {
  const approvalHistoryPath = requestSchema.path('approvalHistory');
  if (approvalHistoryPath && approvalHistoryPath.schema) {
    const decidedByPath = approvalHistoryPath.schema.path('decidedBy');
    if (decidedByPath && decidedByPath.schema) {
      const idPath = decidedByPath.schema.path('id');
      console.log('📋 Schema verification:');
      console.log('   • idPath instance:', idPath?.instance);
      console.log('   • idPath options:', idPath?.options);
      console.log('   • idPath type should be "String":', idPath?.instance === 'String' ? '✅ YES' : '❌ NO');
    }
  }
} catch (error) {
  console.log('Schema debug error:', error.message);
}

// Login endpoint
app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    
    if (!user) return res.json({ success: false, message: 'User not found' });
    if (user.password !== password) return res.json({ success: false, message: 'Wrong password' });
    
    res.json({
      success: true,
      token: 'dummy_token_' + user._id,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        division: user.division,
        department: user.department
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// ✅ ADD THIS: Debug endpoint to check what's happening
app.post('/api/debug/submit-test', async (req, res) => {
  try {
    console.log('🔍 DEBUG: Received submission data:', JSON.stringify(req.body, null, 2));
    
    const { formId, formName, formType, formData, priority, user } = req.body;
    
    // Check if user exists
    const dbUser = await User.findOne({ email: user.email });
    
    if (!dbUser) {
      console.log('❌ DEBUG: User not found in database');
      console.log('📊 Database users:', await User.find({}, 'name email'));
      
      return res.json({
        success: false,
        message: `User ${user.email} not found in database`,
        databaseUsers: await User.find({}, 'name email role division'),
        submittedUser: user
      });
    }
    
    console.log('✅ DEBUG: User found:', dbUser);
    
    res.json({
      success: true,
      message: 'Debug check passed',
      userExists: true,
      userId: dbUser._id,
      submittedData: req.body
    });
    
  } catch (error) {
    console.error('DEBUG error:', error);
    res.json({ success: false, message: error.message });
  }
});

// Get all requests (admin)
app.get('/api/requests', async (req, res) => {
  try {
    const { status, requesterId, division } = req.query;
    let query = {};
    
    if (status && status !== 'all') query.status = status;
    if (requesterId) query.requesterId = requesterId;
    if (division) query.requesterDivision = division;
    
    const requests = await Request.find(query).sort({ createdAt: -1 });
    res.json({ success: true, data: requests, count: requests.length });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// ✅ ADD THIS: Emergency fix endpoint to make all existing requests visible
app.get('/api/fix-all-requests', async (req, res) => {
  try {
    const result = await Request.updateMany(
      {}, // All requests
      { $set: { visibleToApprover: true } }
    );
    
    res.json({
      success: true,
      message: `Fixed ${result.modifiedCount} requests. All now visible to approvers.`,
      modifiedCount: result.modifiedCount
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// ✅ ADD THIS: Test forwarding functionality
app.post('/api/test-forward', async (req, res) => {
  try {
    const { fromDivision, toDivision } = req.body;
    
    console.log(`🧪 Testing forwarding from ${fromDivision} to ${toDivision}`);
    
    // Create a test request
    const testUser = await User.findOne({ division: fromDivision, role: 'requester' });
    
    if (!testUser) {
      return res.json({
        success: false,
        message: `No requester found in ${fromDivision} division`
      });
    }
    
    const testRequest = await Request.create({
      formId: 'TEST_FORWARD',
      formName: 'Test Forwarding Request',
      formType: 'test',
      formData: { test: 'forwarding' },
      priority: 'high',
      requesterId: testUser._id,
      requesterName: testUser.name,
      requesterEmail: testUser.email,
      requesterDivision: testUser.division,
      requesterDepartment: testUser.department,
      currentDivision: testUser.division,
      status: 'pending',
      dashboardCategory: 'pending',
      visibleToRequester: true,
      visibleToApprover: true,
      approvalHistory: [{
        division: testUser.division,
        action: 'submitted',
        comment: 'Test request created',
        decidedBy: {
          id: String(testUser._id),
          name: testUser.name,
          role: testUser.role,
          division: testUser.division
        },
        timestamp: new Date()
      }]
    });
    
    // Now forward it
    const forwardStatus = `forwarded-to-${toDivision.toLowerCase()}`;
    
    testRequest.status = forwardStatus;
    testRequest.currentDivision = toDivision;
    testRequest.forwardedToDivision = toDivision;
    testRequest.assignedToDivision = toDivision;
    testRequest.visibleToApprover = true;
    testRequest.dashboardCategory = 'forwarded';
    
    testRequest.approvalHistory.push({
      division: fromDivision,
      action: 'forwarded',
      comment: `Test forwarding from ${fromDivision} to ${toDivision}`,
      decidedBy: {
        id: 'test-id',
        name: 'Test Approver',
        role: 'approver',
        division: fromDivision
      },
      targetDivision: toDivision,
      timestamp: new Date()
    });
    
    await testRequest.save({ validateBeforeSave: false });
    
    res.json({
      success: true,
      message: `Test request created and forwarded from ${fromDivision} to ${toDivision}`,
      data: {
        requestId: testRequest._id,
        originalDivision: fromDivision,
        targetDivision: toDivision,
        status: forwardStatus,
        currentDivision: testRequest.currentDivision
      }
    });
    
  } catch (error) {
    console.error('Test forward error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// ============ START SERVER ============
const PORT = 5001;
app.listen(PORT, () => {
  console.log(`\n🚀 Server running on http://localhost:${PORT}`);
  console.log(`\n🎯 CRITICAL FLOW FOR REQUESTERS:`);
  console.log('   • Hannah (IT): Submit form → Shows in Recent Requests & All Requests');
  console.log('   • Beza (QA): Submit form → Shows in Recent Requests & All Requests');
  console.log('   • Biniyam (Maintenance): Submit form → Shows in Recent Requests & All Requests');
  console.log('   • Dagim (HR): Submit form → Shows in Recent Requests & All Requests');
  console.log(`\n📊 DASHBOARD CATEGORIES:`);
  console.log('   • Recent Requests: All requests (default view)');
  console.log('   • Pending: Only "pending" status');
  console.log('   • In Review: Being reviewed by own division');
  console.log('   • Forwarded: Sent to other divisions');
  console.log('   • Completed: Finished requests');
  console.log('   • Rejected: Returned requests');
  console.log(`\n🔄 FORWARDING FIX APPLIED:`);
  console.log('   • When forwarding: currentDivision updated to target division');
  console.log('   • Target division approvers can see forwarded requests in "Pending Approval"');
  console.log('   • Target division can activate forwarded requests');
  console.log(`\n🔗 KEY ENDPOINTS:`);
  console.log('   • POST /api/requests → Submit new request');
  console.log('   • GET /api/requests/requester/:email → Get all requests for requester');
  console.log('   • POST /api/requests/my-queue → Dashboard data (with tab filtering)');
  console.log('   • POST /api/requests/:id/decide → Forward, complete, or reject requests');
  console.log('   • POST /api/test-forward → Test forwarding between divisions');
  console.log(`\n🏢 DIVISIONS READY:`);
  console.log('   • IT Department: Hannah (requester) → Selam (approver)');
  console.log('   • QA Department: Beza (requester) → Mark (approver)');
  console.log('   • Maintenance: Biniyam (requester) → Tizita (approver)');
  console.log('   • HR Department: Dagim (requester) → Demeke (approver)');
  console.log(`\n🚨 IMPORTANT: If approvers can't see requests, run:`);
  console.log('   http://localhost:5001/api/fix-all-requests');
  console.log(`\n🧪 Test forwarding:`);
  console.log('   POST /api/test-forward with { "fromDivision": "IT", "toDivision": "QA" }');
});