// Carol Quest: classic ESP32 DevKit + INMP441 (L/R tied to GND).
// Arduino-ESP32 board package 2.0.17; legacy ESP-IDF I2S API.
// USB serial sends one JSON pitch packet per line, 115200 baud.
#include <Arduino.h>
#include <driver/i2s.h>
#include <math.h>
constexpr i2s_port_t PORT = I2S_NUM_0;
constexpr int BCLK=26, WS=25, DATA=33, LED=2;
constexpr int BUTTON_PINS[]={18,19,23};
const char* BUTTON_KEYS[]={"UP","DOWN","OK"};
bool rawButton[]={HIGH,HIGH,HIGH},stableButton[]={HIGH,HIGH,HIGH};
unsigned long changedAt[]={0,0,0};
void readButtons(){
  for(int i=0;i<3;i++){
    bool value=digitalRead(BUTTON_PINS[i]);
    if(value!=rawButton[i]){rawButton[i]=value;changedAt[i]=millis();}
    if(value!=stableButton[i]&&millis()-changedAt[i]>=35){
      stableButton[i]=value;
      if(value==LOW)Serial.printf("{\"type\":\"button\",\"key\":\"%s\"}\n",BUTTON_KEYS[i]);
    }
  }
}
constexpr int RATE=16000, N=1024, MIN_LAG=RATE/1000, MAX_LAG=RATE/65;
static int32_t raw[N];
static float signalBuffer[N], diff[MAX_LAG+2];
static bool i2sOK=false;
static unsigned long ledUntil=0;
static char commandBuffer[32]; static size_t commandLen=0;
bool startI2S(){
  i2s_config_t cfg = {};
  cfg.mode=(i2s_mode_t)(I2S_MODE_MASTER|I2S_MODE_RX);
  cfg.sample_rate=RATE; cfg.bits_per_sample=I2S_BITS_PER_SAMPLE_32BIT;
  cfg.channel_format=I2S_CHANNEL_FMT_ONLY_LEFT;
  cfg.communication_format=I2S_COMM_FORMAT_STAND_I2S;
  cfg.intr_alloc_flags=0; cfg.dma_buf_count=6; cfg.dma_buf_len=256;
  cfg.use_apll=false; cfg.tx_desc_auto_clear=false; cfg.fixed_mclk=0;
  i2s_pin_config_t pins = {};
  pins.mck_io_num=I2S_PIN_NO_CHANGE; pins.bck_io_num=BCLK;
  pins.ws_io_num=WS; pins.data_out_num=I2S_PIN_NO_CHANGE; pins.data_in_num=DATA;
  if(i2s_driver_install(PORT,&cfg,0,nullptr)!=ESP_OK)return false;
  if(i2s_set_pin(PORT,&pins)!=ESP_OK){i2s_driver_uninstall(PORT);return false;}
  return true;
}
struct Pitch{float hz,confidence;};
Pitch pitch(){
  size_t received=0;
  esp_err_t err=i2s_read(PORT,raw,sizeof(raw),&received,pdMS_TO_TICKS(180));
  if(err!=ESP_OK||received!=sizeof(raw))return {0,0};
  float mean=0;
  for(int i=0;i<N;i++){signalBuffer[i]=float(raw[i]>>8)/8388608.0f;mean+=signalBuffer[i];}
  mean/=N;float power=0;
  for(int i=0;i<N;i++){signalBuffer[i]-=mean;power+=signalBuffer[i]*signalBuffer[i];}
  // Minimal silence gate, never used to award points.
  if(sqrtf(power/N)<0.00025f)return {0,0};
  float sum=0,best=1;int bestLag=0,chosen=0;
  diff[0]=1;
  for(int lag=1;lag<=MAX_LAG;lag++){
    float value=0;
    for(int j=0;j<N-MAX_LAG;j++){float d=signalBuffer[j]-signalBuffer[j+lag];value+=d*d;}
    sum+=value;diff[lag]=sum>0?value*lag/sum:1;
    if(lag>=MIN_LAG&&diff[lag]<best){best=diff[lag];bestLag=lag;}
  }
  for(int lag=MIN_LAG;lag<MAX_LAG;lag++){
    if(diff[lag]<0.16f){while(lag<MAX_LAG-1&&diff[lag+1]<diff[lag])lag++;chosen=lag;break;}
  }
  if(!chosen&&best<0.25f)chosen=bestLag;
  if(!chosen)return {0,0};
  float refined=chosen;
  if(chosen>1&&chosen<MAX_LAG){float a=diff[chosen-1],b=diff[chosen],c=diff[chosen+1],den=a-2*b+c;if(fabsf(den)>1e-8f)refined+=constrain((a-c)/(2*den),-0.5f,0.5f);}
  return {RATE/refined,1-diff[chosen]};
}
void readCommands(){
  while(Serial.available()){
    char ch=Serial.read();
    if(ch=='\n'){commandBuffer[commandLen]=0;
      if(!strcmp(commandBuffer,"HIT")||!strcmp(commandBuffer,"DODGE")){digitalWrite(LED,HIGH);ledUntil=millis()+(!strcmp(commandBuffer,"HIT")?400:120);}
      else if(!strcmp(commandBuffer,"END")){digitalWrite(LED,LOW);ledUntil=0;}
      commandLen=0;
    }else if(ch!='\r'){if(commandLen<sizeof(commandBuffer)-1)commandBuffer[commandLen++]=ch;else commandLen=0;}
  }
  if(ledUntil&&(int32_t)(millis()-ledUntil)>=0){digitalWrite(LED,LOW);ledUntil=0;}
}
void setup(){
  Serial.begin(115200);pinMode(LED,OUTPUT);digitalWrite(LED,LOW);
  for(int pin:BUTTON_PINS)pinMode(pin,INPUT_PULLUP);
  i2sOK=startI2S();
  if(!i2sOK)Serial.println("{\"type\":\"error\",\"message\":\"I2S initialization failed\"}");
}
void loop(){
  readCommands();readButtons();
  if(!i2sOK){delay(5);return;}
  Pitch p=pitch();
  Serial.printf("{\"type\":\"pitch\",\"hz\":%.2f,\"confidence\":%.3f}\n",p.hz,p.confidence);
  readCommands();readButtons();
}
