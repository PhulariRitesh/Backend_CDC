const express = require('express');
const cors = require('cors');
const multer = require('multer');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/');
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + '-' + file.originalname);
  }
});
const upload = multer({ storage });

// ==================== IN-MEMORY DATA STORAGE ====================
let recruiters = [
  {
    id: 'recruiter1',
    userid: 'admin',
    password: 'admin123',
    companyName: 'Google Inc',
    website: 'www.google.com',
    about: 'Leading technology company',
    category: 'Public Limited',
    sector: 'Information Technology',
    pocName: 'John Doe',
    pocEmail: 'john@google.com',
    pocPhone: '1234567890',
    pocAltEmail: '',
    pocAltPhone: '',
    pocDesignation: 'HR Manager'
  }
];

let students = [
  {
    id: 'student1',
    userid: 'student',
    password: 'student123',
    name: 'Praisy',
    rollNo: '2021001',
    dob: '2003-05-15',
    contactNo: '9876543210',
    altContactNo: '9876543211',
    instituteEmail: 'praisy@iitgoa.ac.in',
    personalEmail: 'praisy@gmail.com',
    currentAddress: '123 Student Hostel',
    currentPincode: '403401',
    permAddress: '456 Home Town',
    permPincode: '403402',
    // Academic Details
    program: 'BTech',
    department: 'Computer Science',
    minor: 'Mathematics',
    yearOfAdmission: '2021',
    yearOfGraduation: '2025',
    cgpa: '9.8',
    school10th: 'ABC High School',
    board10th: 'CBSE',
    percentage10th: '95',
    yearOfPassing10th: '2019',
    school12th: 'XYZ Senior Secondary',
    board12th: 'CBSE',
    percentage12th: '96',
    yearOfPassing12th: '2021',
    resume: null
  }
];

let jobs = [
  {
    id: 'job1',
    recruiterId: 'recruiter1',
    companyName: 'Google Inc',
    // Job Description
    jobRole: 'Software Developer',
    jobDesignation: 'SDE-1',
    jobDescription: 'Develop and maintain software applications',
    jobLocation: 'Bangalore',
    bondType: 'No',
    joiningDate: '2025-07-01',
    expectedNumberOfHires: 10,
    numberOfWorkingWeekdays: 5,
    // Eligibility Criteria
    programs: ['BTech', 'MTech'],
    branches: ['Computer Science', 'Mathematics and Computing'],
    cpi: '7.0',
    backlogsAllowed: 'No',
    olderBatchAllowed: 'No',
    otherCriteria: '',
    // Package Details
    packages: {
      BTech: { ctc: '15 LPA', description: 'Base + Bonus' },
      MTech: { ctc: '18 LPA', description: 'Base + Bonus + RSU' },
      PHD: { ctc: '20 LPA', description: 'Base + Bonus + RSU' }
    },
    // Selection Process
    applicationDeadline: '2025-02-28',
    ppt: 'Yes',
    pptDate: '2025-03-01',
    resumeShortlisting: 'Yes',
    resumeShortlistingDate: '2025-03-05',
    writtenTest: 'Yes',
    testTypes: { technical: true, aptitude: true, caseStudy: false, others: false },
    testDescription: 'Technical and aptitude test',
    groupDiscussion: 'No',
    interview: 'Yes',
    interviewTypes: { technical: true, aptitude: false, hr: true, others: false },
    interviewDescription: 'Technical and HR rounds',
    rounds: '2'
  }
];

let applications = [
  {
    id: 'app1',
    studentId: 'student1',
    jobId: 'job1',
    studentName: 'Praisy',
    role: 'Software Developer',
    program: 'BTech',
    branch: 'Computer Science',
    cpi: 9.8,
    appliedDate: '2025-01-15',
    status: 'Applied'
  }
];

// ==================== AUTHENTICATION ROUTES ====================

// Login Route
app.post('/api/auth/login', (req, res) => {
  const { userid, password } = req.body;

  // Check recruiters
  const recruiter = recruiters.find(r => r.userid === userid && r.password === password);
  if (recruiter) {
    return res.json({
      success: true,
      message: 'Login successful',
      token: 'fake-jwt-token-' + recruiter.id,
      userType: 'recruiter',
      userId: recruiter.id,
      companyName: recruiter.companyName
    });
  }

  // Check students
  const student = students.find(s => s.userid === userid && s.password === password);
  if (student) {
    return res.json({
      success: true,
      message: 'Login successful',
      token: 'fake-jwt-token-' + student.id,
      userType: 'student',
      userId: student.id,
      name: student.name
    });
  }

  return res.status(401).json({
    success: false,
    message: 'Invalid credentials'
  });
});

// ==================== RECRUITER ROUTES ====================

// Recruiter Signup
app.post('/api/recruiter/apply', (req, res) => {
  const { companyName, website, about, pocName, pocEmail, pocAltEmail, category, sector, pocPhone, pocAltPhone } = req.body;

  // Check if company already exists
  const exists = recruiters.find(r => r.pocEmail === pocEmail);
  if (exists) {
    return res.status(400).json({
      success: false,
      message: 'Company with this email already exists'
    });
  }

  const newRecruiter = {
    id: 'recruiter' + (recruiters.length + 1),
    userid: pocEmail.split('@')[0], // Generate userid from email
    password: 'temp' + Math.random().toString(36).slice(-8), // Generate temp password
    companyName,
    website,
    about,
    category,
    sector,
    pocName,
    pocEmail,
    pocPhone,
    pocAltEmail: pocAltEmail || '',
    pocAltPhone: pocAltPhone || '',
    pocDesignation: ''
  };

  recruiters.push(newRecruiter);

  res.json({
    success: true,
    message: 'Application submitted successfully! You will receive login credentials within 24 hours.',
    credentials: {
      userid: newRecruiter.userid,
      password: newRecruiter.password
    }
  });
});

// Get Recruiter Profile
app.get('/api/recruiter/profile/:id', (req, res) => {
  const recruiter = recruiters.find(r => r.id === req.params.id);
  if (!recruiter) {
    return res.status(404).json({ success: false, message: 'Recruiter not found' });
  }
  res.json({ success: true, data: recruiter });
});

// Update Recruiter Profile
app.put('/api/recruiter/profile/:id', (req, res) => {
  const index = recruiters.findIndex(r => r.id === req.params.id);
  if (index === -1) {
    return res.status(404).json({ success: false, message: 'Recruiter not found' });
  }

  recruiters[index] = { ...recruiters[index], ...req.body };
  res.json({ success: true, message: 'Profile updated successfully', data: recruiters[index] });
});

// Update POC Details
app.put('/api/recruiter/poc/:id', (req, res) => {
  const index = recruiters.findIndex(r => r.id === req.params.id);
  if (index === -1) {
    return res.status(404).json({ success: false, message: 'Recruiter not found' });
  }

  const { pocName, pocEmail, pocPhone, pocDesignation } = req.body;
  recruiters[index] = {
    ...recruiters[index],
    pocName,
    pocEmail,
    pocPhone,
    pocDesignation
  };

  res.json({ success: true, message: 'POC details updated successfully', data: recruiters[index] });
});

// Create New Job
app.post('/api/recruiter/job/create', (req, res) => {
  const { recruiterId } = req.body;
  
  const recruiter = recruiters.find(r => r.id === recruiterId);
  if (!recruiter) {
    return res.status(404).json({ success: false, message: 'Recruiter not found' });
  }

  const newJob = {
    id: 'job' + (jobs.length + 1),
    recruiterId,
    companyName: recruiter.companyName,
    jobRole: '',
    jobDesignation: '',
    jobDescription: '',
    jobLocation: '',
    bondType: 'No',
    joiningDate: null,
    expectedNumberOfHires: 0,
    numberOfWorkingWeekdays: 5,
    programs: [],
    branches: [],
    cpi: '',
    backlogsAllowed: 'No',
    olderBatchAllowed: 'No',
    otherCriteria: '',
    packages: {
      BTech: { ctc: '', description: '' },
      MTech: { ctc: '', description: '' },
      PHD: { ctc: '', description: '' }
    },
    applicationDeadline: null,
    ppt: 'No',
    pptDate: null,
    resumeShortlisting: 'No',
    resumeShortlistingDate: null,
    writtenTest: 'No',
    testTypes: {},
    testDescription: '',
    groupDiscussion: 'No',
    interview: 'No',
    interviewTypes: {},
    interviewDescription: '',
    rounds: '1'
  };

  jobs.push(newJob);
  res.json({ success: true, message: 'Job created successfully', jobId: newJob.id, data: newJob });
});

// Update Job Description
app.post('/api/recruiter/job/updateDescription/:jobid', (req, res) => {
  const index = jobs.findIndex(j => j.id === req.params.jobid);
  if (index === -1) {
    return res.status(404).json({ success: false, message: 'Job not found' });
  }

  jobs[index] = { ...jobs[index], ...req.body };
  res.json({ success: true, message: 'Job description updated successfully', data: jobs[index] });
});

// Update Eligibility Criteria
app.put('/api/recruiter/job/:jobid/eligibility', (req, res) => {
  const index = jobs.findIndex(j => j.id === req.params.jobid);
  if (index === -1) {
    return res.status(404).json({ success: false, message: 'Job not found' });
  }

  jobs[index] = { ...jobs[index], ...req.body };
  res.json({ success: true, message: 'Eligibility criteria updated successfully', data: jobs[index] });
});

// Update Package Details
app.put('/api/recruiter/job/:jobid/package', (req, res) => {
  const index = jobs.findIndex(j => j.id === req.params.jobid);
  if (index === -1) {
    return res.status(404).json({ success: false, message: 'Job not found' });
  }

  jobs[index] = { ...jobs[index], packages: req.body.packages };
  res.json({ success: true, message: 'Package details updated successfully', data: jobs[index] });
});

// Update Selection Process
app.put('/api/recruiter/job/:jobid/selection', (req, res) => {
  const index = jobs.findIndex(j => j.id === req.params.jobid);
  if (index === -1) {
    return res.status(404).json({ success: false, message: 'Job not found' });
  }

  jobs[index] = { ...jobs[index], ...req.body };
  res.json({ success: true, message: 'Selection process updated successfully', data: jobs[index] });
});

// Get All Jobs by Recruiter
app.get('/api/recruiter/jobs/:recruiterId', (req, res) => {
  const recruiterJobs = jobs.filter(j => j.recruiterId === req.params.recruiterId);
  res.json({ success: true, data: recruiterJobs });
});

// Get Student Applications for a Job
app.get('/api/recruiter/applications/:recruiterId', (req, res) => {
  const recruiterJobs = jobs.filter(j => j.recruiterId === req.params.recruiterId);
  const jobIds = recruiterJobs.map(j => j.id);
  const recruiterApplications = applications.filter(a => jobIds.includes(a.jobId));
  
  res.json({ success: true, data: recruiterApplications });
});

// ==================== STUDENT ROUTES ====================

// Get Student Profile
app.get('/api/student/profile/:id', (req, res) => {
  const student = students.find(s => s.id === req.params.id);
  if (!student) {
    return res.status(404).json({ success: false, message: 'Student not found' });
  }
  res.json({ success: true, data: student });
});

// Update Contact Details
app.put('/api/student/contact/:id', (req, res) => {
  const index = students.findIndex(s => s.id === req.params.id);
  if (index === -1) {
    return res.status(404).json({ success: false, message: 'Student not found' });
  }

  students[index] = { ...students[index], ...req.body };
  res.json({ success: true, message: 'Contact details updated successfully', data: students[index] });
});

// Update Academic Details
app.put('/api/student/academic/:id', (req, res) => {
  const index = students.findIndex(s => s.id === req.params.id);
  if (index === -1) {
    return res.status(404).json({ success: false, message: 'Student not found' });
  }

  students[index] = { ...students[index], ...req.body };
  res.json({ success: true, message: 'Academic details updated successfully', data: students[index] });
});

// Upload Resume
app.post('/api/student/resume/upload/:id', upload.single('resume'), (req, res) => {
  const index = students.findIndex(s => s.id === req.params.id);
  if (index === -1) {
    return res.status(404).json({ success: false, message: 'Student not found' });
  }

  if (!req.file) {
    return res.status(400).json({ success: false, message: 'No file uploaded' });
  }

  students[index].resume = req.file.filename;
  res.json({ 
    success: true, 
    message: 'Resume uploaded successfully', 
    filename: req.file.filename 
  });
});

// Get All Available Jobs
app.get('/api/student/jobs', (req, res) => {
  res.json({ success: true, data: jobs });
});

// Apply to a Job
app.post('/api/student/apply/:jobid', (req, res) => {
  const { studentId } = req.body;
  
  const student = students.find(s => s.id === studentId);
  const job = jobs.find(j => j.id === req.params.jobid);

  if (!student || !job) {
    return res.status(404).json({ success: false, message: 'Student or Job not found' });
  }

  // Check if already applied
  const alreadyApplied = applications.find(a => a.studentId === studentId && a.jobId === req.params.jobid);
  if (alreadyApplied) {
    return res.status(400).json({ success: false, message: 'Already applied to this job' });
  }

  const newApplication = {
    id: 'app' + (applications.length + 1),
    studentId,
    jobId: req.params.jobid,
    studentName: student.name,
    role: job.jobRole,
    program: student.program,
    branch: student.department,
    cpi: parseFloat(student.cgpa),
    appliedDate: new Date().toISOString().split('T')[0],
    status: 'Applied'
  };

  applications.push(newApplication);
  res.json({ success: true, message: 'Applied successfully', data: newApplication });
});

// ==================== UTILITY ROUTES ====================

// Health Check
app.get('/health', (req, res) => {
  res.json({ status: 'Server is running', timestamp: new Date().toISOString() });
});

// Get all data (for debugging)
app.get('/api/debug/all', (req, res) => {
  res.json({
    recruiters: recruiters.length,
    students: students.length,
    jobs: jobs.length,
    applications: applications.length
  });
});

// ==================== START SERVER ====================

app.listen(PORT, () => {
  console.log(`🚀 Server is running on http://localhost:${PORT}`);
  console.log(`📊 In-memory storage initialized with:`);
  console.log(`   - ${recruiters.length} recruiters`);
  console.log(`   - ${students.length} students`);
  console.log(`   - ${jobs.length} jobs`);
  console.log(`   - ${applications.length} applications`);
  console.log(`\n🔐 Test Credentials:`);
  console.log(`   Recruiter: userid=admin, password=admin123`);
  console.log(`   Student: userid=student, password=student123`);
});

module.exports = app;