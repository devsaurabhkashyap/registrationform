import React, { useState, useEffect } from 'react';
import { useForm, Controller, useFieldArray } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import {
  Box,
  Button,
  Typography,
  Container,
  ThemeProvider,
  createTheme,
  CssBaseline,
  RadioGroup,
  FormControlLabel,
  Radio,
  TextField,
  Paper,
  Checkbox,
  FormGroup,
  Snackbar,
  Alert,
} from '@mui/material';

const lightTheme = createTheme({
  palette: {
    mode: 'light',
    primary: {
      main: '#1976d2',
    },
    background: {
      default: '#f4f6f8',
      paper: '#ffffff',
    },
  },
  typography: {
    fontFamily: '"Roboto", "Helvetica", "Arial", sans-serif',
    fontSize: 13,
    h5: {
      fontWeight: 600,
      fontSize: '2rem',
      marginBottom: '1rem',
      textAlign: 'center',
      color: '#115293',
    },
  },
  components: {
    MuiTextField: {
      defaultProps: {
        size: 'small',
      },
      styleOverrides: {
        root: {
          marginBottom: '1.5rem',
        },
      },
    },
  },
});

const schema = yup.object().shape({
  applicantName: yup.string().required('Name is required'),
  numberOfComponents: yup.number().typeError('Must be a number').required('Number is required').min(1, 'Minimum 1 component required').max(4, 'Maximum 4 components allowed'),
  components: yup.array().of(
    yup.object().shape({
      componentName: yup.string().required('Component is required'),
      temperature: yup.number().required('Temperature value is required').typeError('Must be a number'),
      humidity: yup.number().required('Humidity value is required').typeError('Must be a number'),
      capacity: yup.number().nullable().when('componentName', {
        is: (val) => val !== 'Reefer',
        then: (s) => s.required('Capacity is required').typeError('Must be a number'),
        otherwise: (s) => s.nullable().transform((value, originalValue) => String(originalValue).trim() === '' ? null : value),
      }),
      reeferLoadCapacity: yup.number().nullable().when('componentName', {
        is: 'Reefer',
        then: (s) => s.required('Load capacity is required').typeError('Must be a number'),
        otherwise: (s) => s.nullable().transform((value, originalValue) => String(originalValue).trim() === '' ? null : value),
      }),
      reeferNumVehicles: yup.number().nullable().when('componentName', {
        is: 'Reefer',
        then: (s) => s.required('Number of vehicles is required').typeError('Must be a number'),
        otherwise: (s) => s.nullable().transform((value, originalValue) => String(originalValue).trim() === '' ? null : value),
      }),
      produceName: yup.string().required('Produce name is required'),
    })
  ),
  address: yup.string().required('Address is required'),
  pincode: yup.string().matches(/^[0-9]+$/, 'Must contain only numbers').length(6, 'Must be exactly 6 digits').required('Pincode is required'),
  sameAddressForAllComponents: yup.string().required('Required'),
  goTagIt: yup.string().required('Required'),
  phone: yup.string().matches(/^[0-9]+$/, 'Must contain only numbers').required('Phone number is required'),
  email: yup.string().email('Invalid email').required('Email is required'),
  facilityDescription: yup.string()
    .required('Facility description is required')
    .test('word-count', 'Maximum 500 words', (value) => {
      if (!value) return true;
      return value.trim().split(/\s+/).length <= 500;
    }),
});

export default function RegistrationForm() {
  const [submitted, setSubmitted] = useState(false);
  const [countdown, setCountdown] = useState(3);
  const [openSnackbar, setOpenSnackbar] = useState(false);

  const {
    control,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm({
    resolver: yupResolver(schema),
    defaultValues: {
      applicantName: '',
      numberOfComponents: 1,
      components: [
        {
          componentName: '',
          temperature: null,
          humidity: null,
          capacity: null,
          reeferLoadCapacity: null,
          reeferNumVehicles: null,
          produceName: '',
        }
      ],
      address: '',
      pincode: '',
      sameAddressForAllComponents: '',
      goTagIt: '',
      phone: '',
      email: '',
      facilityDescription: '',
    },
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: 'components',
  });

  const watchNumberOfComponents = watch('numberOfComponents');

  useEffect(() => {
    let newVal = parseInt(watchNumberOfComponents, 10);
    if (!isNaN(newVal) && newVal > 0) {
      if (newVal > 4) newVal = 4; // Cap at 4 visually
      if (newVal > fields.length) {
        for (let i = fields.length; i < newVal; i++) {
          append({
            componentName: '',
            temperature: null,
            humidity: null,
            capacity: null,
            reeferLoadCapacity: null,
            reeferNumVehicles: null,
            produceName: '',
          });
        }
      } else if (newVal < fields.length) {
        for (let i = fields.length - 1; i >= newVal; i--) {
          remove(i);
        }
      }
    }
  }, [watchNumberOfComponents, fields.length, append, remove]);

  const onSubmit = (data) => {
    console.log('Form Data:', data);
    setSubmitted(true);
  };

  useEffect(() => {
    if (submitted && countdown > 0) {
      const timer = setTimeout(() => setCountdown(countdown - 1), 1000);
      return () => clearTimeout(timer);
    } else if (submitted && countdown === 0) {
      window.location.href = 'https://www.nccd.gov.in';
    }
  }, [submitted, countdown]);

  if (submitted) {
    return (
      <ThemeProvider theme={lightTheme}>
        <CssBaseline />
        <Container maxWidth="md" sx={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <Paper sx={{ p: 4, width: '100%', textAlign: 'center' }}>
            <Typography variant="h5" color="primary" sx={{ mb: 2 }}>Success!</Typography>
            <Typography variant="body1" sx={{ fontSize: '1.2rem', color: '#333', mb: 3 }}>
              Your form has been submitted successfully. You will be contacted by NCCD.
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Redirecting in {countdown}...
            </Typography>
          </Paper>
        </Container>
      </ThemeProvider>
    );
  }

  const getComponentError = (index, fieldName) => {
    return errors?.components?.[index]?.[fieldName];
  };

  const watchComponents = watch('components');

  return (
    <ThemeProvider theme={lightTheme}>
      <CssBaseline />
      <Box sx={{ minHeight: '100vh', py: 5 }}>
        <Container maxWidth="md">
          <Paper elevation={3} sx={{ p: { xs: 3, sm: 5 }, borderRadius: 2, textAlign: 'left' }}>
            <Typography variant="h5" sx={{ mb: 4 }}>Register Form</Typography>

            <form onSubmit={handleSubmit(onSubmit)}>
              
              {/* 1. Name of applicant */}
              <Typography sx={{ fontWeight: 'bold', color: '#333', mb: 1 }}>
                Name of applicant <Box component="span" sx={{ color: 'error.main' }}>*</Box>
              </Typography>
              <Controller
                name="applicantName"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    fullWidth
                    placeholder="e.g., Aarav Sharma"
                    variant="outlined"
                    error={!!errors.applicantName}
                    helperText={errors.applicantName?.message}
                  />
                )}
              />

              {/* Number of Components */}
              <Typography sx={{ fontWeight: 'bold', color: '#333', mb: 1 }}>
                No. of cold chain component <Box component="span" sx={{ color: 'error.main' }}>*</Box>
              </Typography>
              <Controller
                name="numberOfComponents"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    type="number"
                    placeholder="e.g., 2"
                    variant="outlined"
                    sx={{ width: '150px' }}
                    inputProps={{ min: 1, max: 4 }}
                    onChange={(e) => {
                      const val = parseInt(e.target.value, 10);
                      if (val > 4) {
                        setOpenSnackbar(true);
                        field.onChange(4);
                      } else {
                        field.onChange(e.target.value);
                      }
                    }}
                    error={!!errors.numberOfComponents}
                    helperText={errors.numberOfComponents?.message}
                  />
                )}
              />

              {/* Dynamic Components Array */}
              {fields.map((item, index) => {
                const selectedNames = watchComponents?.map(c => c.componentName).filter(Boolean) || [];

                return (
                  <Box key={item.id} sx={{ mb: 4, p: 3, border: '1px solid #e0e0e0', borderRadius: 2, bgcolor: '#fafafa' }}>
                    <Typography variant="subtitle1" sx={{ fontWeight: 'bold', color: '#115293', mb: 2 }}>
                      Component {index + 1}
                    </Typography>

                    {/* Component Name */}
                    <Typography sx={{ fontWeight: 'bold', color: '#333', mb: 1 }}>
                      Name of cold chain component: <Box component="span" sx={{ color: 'error.main' }}>*</Box>
                    </Typography>
                    <Controller
                      name={`components.${index}.componentName`}
                      control={control}
                      render={({ field }) => (
                        <FormGroup row sx={{ mb: 2 }}>
                          {['Cold storage', 'Reefer', 'Pack house', 'Ripening'].map((opt) => {
                            const isSelectedElsewhere = field.value !== opt && selectedNames.includes(opt);
                            return (
                              <FormControlLabel
                                key={opt}
                                label={opt}
                                control={
                                  <Checkbox
                                    checked={field.value === opt}
                                    disabled={isSelectedElsewhere}
                                    onChange={(e) => {
                                      field.onChange(e.target.checked ? opt : '');
                                    }}
                                  />
                                }
                              />
                            );
                          })}
                        </FormGroup>
                      )}
                    />
                    {getComponentError(index, 'componentName') && <Typography color="error" variant="caption" display="block" sx={{ mt: -2, mb: 2 }}>{getComponentError(index, 'componentName').message}</Typography>}

                    {/* Temperature and Humidity */}
                    <Box sx={{ display: 'flex', alignItems: 'flex-start', flexWrap: 'wrap', gap: 4, mb: 3 }}>
                      {/* Temperature */}
                      <Box sx={{ display: 'flex', flexDirection: 'column' }}>
                        <Typography sx={{ fontWeight: 'bold', color: '#333', mb: 1 }}>
                          Temperature <Box component="span" sx={{ color: 'error.main' }}>*</Box>
                        </Typography>
                        <Box sx={{ display: 'flex', alignItems: 'center' }}>
                          <Controller
                            name={`components.${index}.temperature`}
                            control={control}
                            render={({ field }) => (
                              <TextField
                                {...field}
                                value={field.value ?? ''}
                                type="number"
                                placeholder="Temp (e.g., 25)"
                                variant="outlined"
                                size="small"
                                sx={{ mb: 0, width: { xs: '100%', sm: '180px' } }}
                                error={!!getComponentError(index, 'temperature')}
                                helperText={getComponentError(index, 'temperature')?.message}
                              />
                            )}
                          />
                          <Typography sx={{ ml: 1, color: '#333', fontWeight: 500 }}>
                            °C
                          </Typography>
                        </Box>
                      </Box>
                      {/* Humidity */}
                      <Box sx={{ display: 'flex', flexDirection: 'column' }}>
                        <Typography sx={{ fontWeight: 'bold', color: '#333', mb: 1 }}>
                          Humidity <Box component="span" sx={{ color: 'error.main' }}>*</Box>
                        </Typography>
                        <Box sx={{ display: 'flex', alignItems: 'center' }}>
                          <Controller
                            name={`components.${index}.humidity`}
                            control={control}
                            render={({ field }) => (
                              <TextField
                                {...field}
                                value={field.value ?? ''}
                                type="number"
                                placeholder="Humidity (e.g., 60)"
                                variant="outlined"
                                size="small"
                                sx={{ mb: 0, width: { xs: '100%', sm: '180px' } }}
                                error={!!getComponentError(index, 'humidity')}
                                helperText={getComponentError(index, 'humidity')?.message}
                              />
                            )}
                          />
                          <Typography sx={{ ml: 1, color: '#333', fontWeight: 500 }}>
                            %
                          </Typography>
                        </Box>
                      </Box>
                    </Box>

                    {/* Conditional Capacity Rendering */}
                    {watchComponents?.[index]?.componentName === 'Reefer' ? (
                      <Box sx={{ display: 'flex', alignItems: 'flex-start', flexWrap: 'wrap', gap: 4, mb: '1.5rem' }}>
                        {/* Max Load Capacity */}
                        <Box sx={{ display: 'flex', flexDirection: 'column' }}>
                          <Typography sx={{ fontWeight: 'bold', color: '#333', mb: 1 }}>
                            Max. Load Capacity of Vehicle/Fleet <Box component="span" sx={{ color: 'error.main' }}>*</Box>
                          </Typography>
                          <Box sx={{ display: 'flex', alignItems: 'center' }}>
                            <Controller
                              name={`components.${index}.reeferLoadCapacity`}
                              control={control}
                              render={({ field }) => (
                                <TextField
                                  {...field}
                                  value={field.value ?? ''}
                                  type="number"
                                  placeholder="e.g., 20"
                                  variant="outlined"
                                  sx={{ mb: 0, width: { xs: '100%', sm: '280px' } }}
                                  error={!!getComponentError(index, 'reeferLoadCapacity')}
                                  helperText={getComponentError(index, 'reeferLoadCapacity')?.message}
                                />
                              )}
                            />
                            <Typography sx={{ ml: 2, color: '#333', fontWeight: 500 }}>
                              MT.
                            </Typography>
                          </Box>
                        </Box>

                        {/* No. of Vehicles */}
                        <Box sx={{ display: 'flex', flexDirection: 'column' }}>
                          <Typography sx={{ fontWeight: 'bold', color: '#333', mb: 1 }}>
                            No. of Vehicles <Box component="span" sx={{ color: 'error.main' }}>*</Box>
                          </Typography>
                          <Box sx={{ display: 'flex', alignItems: 'center' }}>
                            <Controller
                              name={`components.${index}.reeferNumVehicles`}
                              control={control}
                              render={({ field }) => (
                                <TextField
                                  {...field}
                                  value={field.value ?? ''}
                                  type="number"
                                  placeholder="e.g., 5"
                                  variant="outlined"
                                  sx={{ mb: 0, width: { xs: '100%', sm: '280px' } }}
                                  error={!!getComponentError(index, 'reeferNumVehicles')}
                                  helperText={getComponentError(index, 'reeferNumVehicles')?.message}
                                />
                              )}
                            />
                          </Box>
                        </Box>
                      </Box>
                    ) : (
                      <Box sx={{ mb: '1.5rem' }}>
                        <Typography sx={{ fontWeight: 'bold', color: '#333', mb: 1 }}>
                          Max capacity of selected component <Box component="span" sx={{ color: 'error.main' }}>*</Box>
                        </Typography>
                        <Box sx={{ display: 'flex', alignItems: 'center' }}>
                          <Controller
                            name={`components.${index}.capacity`}
                            control={control}
                            render={({ field }) => (
                              <TextField
                                {...field}
                                value={field.value ?? ''}
                                type="number"
                                placeholder="e.g., 500"
                                variant="outlined"
                                sx={{ mb: 0, width: { xs: '100%', sm: '280px' } }}
                                error={!!getComponentError(index, 'capacity')}
                                helperText={getComponentError(index, 'capacity')?.message}
                              />
                            )}
                          />
                          <Typography sx={{ ml: 2, color: '#333', fontWeight: 500 }}>
                            MT.
                          </Typography>
                        </Box>
                      </Box>
                    )}

                    {/* Produce Name */}
                    <Typography sx={{ fontWeight: 'bold', color: '#333', mb: 1 }}>
                      Name of the produce <Box component="span" sx={{ color: 'error.main' }}>*</Box>
                    </Typography>
                    <Controller
                      name={`components.${index}.produceName`}
                      control={control}
                      render={({ field }) => (
                        <TextField
                          {...field}
                          fullWidth
                          placeholder="e.g., Apples, Potatoes"
                          variant="outlined"
                          sx={{ mb: 0 }}
                          error={!!getComponentError(index, 'produceName')}
                          helperText={getComponentError(index, 'produceName')?.message}
                        />
                      )}
                    />
                  </Box>
                );
              })}

              {/* 5. Address */}
              <Typography sx={{ fontWeight: 'bold', color: '#333', mb: 1 }}>
                Address of the project <Box component="span" sx={{ color: 'error.main' }}>*</Box>
              </Typography>
              <Controller
                name="address"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    fullWidth
                    placeholder="e.g., 123 Industrial Park, Sector 4, Mumbai"
                    variant="outlined"
                    multiline
                    rows={2}
                    error={!!errors.address}
                    helperText={errors.address?.message}
                  />
                )}
              />

              {/* Pincode */}
              <Typography sx={{ fontWeight: 'bold', color: '#333', mb: 1 }}>
                Pincode <Box component="span" sx={{ color: 'error.main' }}>*</Box>
              </Typography>
              <Controller
                name="pincode"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    fullWidth
                    placeholder="e.g., 400001"
                    variant="outlined"
                    onChange={(e) => {
                      const val = e.target.value.replace(/[^0-9]/g, '');
                      field.onChange(val);
                    }}
                    error={!!errors.pincode}
                    helperText={errors.pincode?.message}
                  />
                )}
              />

              {/* Is the address for all the components same? */}
              <Box sx={{ mb: 3 }}>
                <Typography sx={{ fontWeight: 'bold', color: '#333' }}>
                  Is the address for all the components same? <Box component="span" sx={{ color: 'error.main' }}>*</Box>
                </Typography>
                <Controller
                  name="sameAddressForAllComponents"
                  control={control}
                  render={({ field }) => (
                    <RadioGroup row {...field}>
                      <FormControlLabel value="Yes" control={<Radio />} label="Yes" />
                      <FormControlLabel value="No" control={<Radio />} label="No" />
                    </RadioGroup>
                  )}
                />
                {errors.sameAddressForAllComponents && <Typography color="error" variant="caption">{errors.sameAddressForAllComponents.message}</Typography>}
              </Box>

              {/* 6. Geotag ID */}
              <Box sx={{ mb: 3 }}>
                <Typography sx={{ fontWeight: 'bold', color: '#333' }}>
                  Do you want Geotag ID? <Box component="span" sx={{ color: 'error.main' }}>*</Box>
                </Typography>
                <Controller
                  name="goTagIt"
                  control={control}
                  render={({ field }) => (
                    <RadioGroup 
                      row 
                      {...field}
                      onChange={(e) => {
                        const val = e.target.value;
                        if (val === 'Yes') {
                          if ("geolocation" in navigator) {
                            navigator.geolocation.getCurrentPosition(
                              (position) => {
                                // User granted permission
                                console.log("Geotag captured:", position.coords.latitude, position.coords.longitude);
                              },
                              (error) => {
                                // User denied permission or error occurred
                                setValue('goTagIt', 'No', { shouldValidate: true });
                              }
                            );
                          } else {
                            alert("Geolocation is not supported by your browser.");
                            setValue('goTagIt', 'No', { shouldValidate: true });
                          }
                        }
                        field.onChange(val);
                      }}
                    >
                      <FormControlLabel value="Yes" control={<Radio />} label="Yes" />
                      <FormControlLabel value="No" control={<Radio />} label="No" />
                    </RadioGroup>
                  )}
                />
                {errors.goTagIt && <Typography color="error" variant="caption" sx={{ display: 'block', mb: 1 }}>{errors.goTagIt.message}</Typography>}
                <Box sx={{ mt: 1, p: 1.5, bgcolor: '#f8f9fa', borderRadius: 1, borderLeft: '4px solid #1976d2' }}>
                  <Typography variant="body2" sx={{ color: '#555', mb: 0.5 }}>
                    <strong>Note:</strong>
                  </Typography>
                  <Typography variant="body2" sx={{ color: '#555', mb: 0.5 }}>
                    <strong>Case I:</strong> If a user clicks on <em>Yes</em>, then the location popup will appear as 'Allow while visiting the site', 'Allow this time', and 'Never allow'.
                  </Typography>
                  <Typography variant="body2" sx={{ color: '#555' }}>
                    <strong>Case II:</strong> If a user clicks on <em>No</em>, then the popup will not appear.
                  </Typography>
                </Box>
              </Box>

              {/* 8 & 9. Contact Information */}
              <Typography sx={{ fontWeight: 'bold', color: '#333', mb: 1 }}>
                Contact Information <Box component="span" sx={{ color: 'error.main' }}>*</Box>
              </Typography>
              <Box sx={{ display: 'flex', gap: 2, flexDirection: { xs: 'column', sm: 'row' } }}>
                <Controller
                  name="phone"
                  control={control}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      fullWidth
                      placeholder="Phone (e.g., 9876543210)"
                      variant="outlined"
                      onChange={(e) => {
                        const val = e.target.value.replace(/[^0-9]/g, '');
                        field.onChange(val);
                      }}
                      error={!!errors.phone}
                      helperText={errors.phone?.message}
                    />
                  )}
                />
                <Controller
                  name="email"
                  control={control}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      fullWidth
                      type="email"
                      placeholder="Email (e.g., aarav@example.com)"
                      variant="outlined"
                      error={!!errors.email}
                      helperText={errors.email?.message}
                    />
                  )}
                />
              </Box>

              {/* 10. 500 words */}
              <Typography sx={{ fontWeight: 'bold', color: '#333', mb: 1 }}>
                Tell us about the facility in 500 words <Box component="span" sx={{ color: 'error.main' }}>*</Box>
              </Typography>
              <Controller
                name="facilityDescription"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    fullWidth
                    placeholder="e.g., Our facility specializes in maintaining an uninterrupted cold chain..."
                    variant="outlined"
                    multiline
                    rows={4}
                    error={!!errors.facilityDescription}
                    helperText={errors.facilityDescription?.message}
                  />
                )}
              />

              {/* Submit Button */}
              <Button
                type="submit"
                variant="contained"
                fullWidth
                size="large"
                sx={{ mt: 2 }}
              >
                Submit
              </Button>

            </form>
          </Paper>
        </Container>
      </Box>

      <Snackbar 
        open={openSnackbar} 
        autoHideDuration={4000} 
        onClose={() => setOpenSnackbar(false)} 
        anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
      >
        <Alert onClose={() => setOpenSnackbar(false)} severity="warning" variant="filled" sx={{ width: '100%', fontSize: '1.1rem' }}>
          You can add maximum limit of 4.
        </Alert>
      </Snackbar>

    </ThemeProvider>
  );
}
