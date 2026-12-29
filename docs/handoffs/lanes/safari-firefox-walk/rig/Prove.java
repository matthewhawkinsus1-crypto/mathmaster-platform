import java.net.*;
// Java (the Firestore emulator is Java) is not held by nodeGuard: by the proxy setting, or if it ignores that, by the network.
public class Prove { public static void main(String[] a) throws Exception {
  int through = 0;
  try { int code = ((HttpURLConnection) new URL("http://control.example/java").openConnection()).getResponseCode(); if (code != 403) through++; } catch (Exception e) { }
  try (Socket s = new Socket(Proxy.NO_PROXY)) { s.connect(new InetSocketAddress("142.250.72.10", 443), 3000); through++; } catch (Exception e) { }
  System.out.println(through); } }
