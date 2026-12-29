// Made by ios/tools/metal.py from the web version. Do not edit by hand.
#include <metal_stdlib>
#include <simd/simd.h>
#pragma clang diagnostic ignored "-Wunused-variable"
#pragma clang diagnostic ignored "-Wunused-const-variable"
using metal::uint;

// ===== motes =====
namespace n_motes {


struct _mslBufferSizes {
    uint size3;
};

struct type_4 {
    metal::float4 inner[4];
};
struct type_5 {
    metal::float4 inner[8];
};
struct type_6 {
    metal::float4 inner[64];
};
struct U {
    metal::float2 S;
    float t;
    float dt;
    metal::packed_float3 B;
    float fl;
    metal::float2 Q;
    metal::float2 V;
    metal::float4 O0_;
    metal::float4 O1_;
    metal::float4 O2_;
    metal::packed_float3 A;
    float gz;
    metal::packed_float3 C;
    float sd;
    metal::float2 Z;
    float ce;
    float dk;
    float held;
    float calm;
    float nh;
    float pad;
    type_4 G;
    type_4 GV;
    type_4 J;
    type_5 H;
    type_6 D;
    metal::packed_float3 eye;
    float focal;
    metal::packed_float3 right;
    float _a;
    metal::packed_float3 up;
    float _b;
    metal::packed_float3 fwd;
    float _c;
    metal::float4 wb;
    type_4 GS;
    type_4 JW;
    metal::float4 MA;
    metal::float4 MC;
};
struct P {
    metal::packed_float3 p;
    float l;
    metal::packed_float3 v;
    float k;
    metal::float2 r;
    float e;
    float o;
};
typedef P type_11[1];
constant uint INK = 8000u;
constant bool VOL = true;

float hs(
    metal::float2 p_1
) {
    return metal::fract(metal::sin(metal::dot(p_1, metal::float2(41.3, 289.1))) * 43758.5);
}

float ns(
    metal::float2 p_2
) {
    metal::float2 f = {};
    metal::float2 i = metal::floor(p_2);
    f = metal::fract(p_2);
    metal::float2 _e4 = f;
    metal::float2 _e5 = f;
    metal::float2 _e7 = f;
    f = (_e4 * _e5) * (metal::float2(3.0) - (2.0 * _e7));
    float _e14 = hs(i);
    float _e19 = hs(i + metal::float2(1.0, 0.0));
    float _e21 = f.x;
    float _e27 = hs(i + metal::float2(0.0, 1.0));
    float _e32 = hs(i + metal::float2(1.0, 1.0));
    float _e34 = f.x;
    float _e37 = f.y;
    return metal::mix(metal::mix(_e14, _e19, _e21), metal::mix(_e27, _e32, _e34), _e37);
}

int naga_f2i32(float value) {
    return static_cast<int>(metal::clamp(value, -2147483600.0, 2147483500.0));
}

metal::float4 bul(
    float a,
    constant U& u
) {
    float x_5 = metal::clamp(a, 0.0, 1.0) * 63.0;
    int i_1 = naga_f2i32(metal::floor(x_5));
    float f_1 = metal::fract(x_5);
    metal::float4 a0_ = u.D.inner[metal::max(as_type<int>(as_type<uint>(i_1) - as_type<uint>(1)), 0)];
    metal::float4 a1_ = u.D.inner[i_1];
    metal::float4 a2_ = u.D.inner[metal::min(as_type<int>(as_type<uint>(i_1) + as_type<uint>(1)), 63)];
    metal::float4 a3_ = u.D.inner[metal::min(as_type<int>(as_type<uint>(i_1) + as_type<uint>(2)), 63)];
    return a1_ + ((0.5 * f_1) * ((a2_ - a0_) + (f_1 * (((((2.0 * a0_) - (5.0 * a1_)) + (4.0 * a2_)) - a3_) + (f_1 * (((3.0 * (a1_ - a2_)) + a3_) - a0_))))));
}

metal::float4 rest(
    constant U& u
) {
    float _e3 = u.S.x;
    float _e9 = u.S.y;
    return metal::float4(20.0, _e3 - 20.0, 20.0, _e9 - 20.0);
}

metal::float4 wl(
    metal::float2 p_3,
    constant U& u
) {
    float _e3 = u.pad;
    if (_e3 < 0.5) {
        metal::float4 _e6 = rest(u);
        return _e6;
    }
    metal::float2 _e12 = u.S;
    metal::float2 a_1 = (p_3 - metal::float2(20.0)) / (_e12 - metal::float2(40.0));
    metal::float4 _e17 = rest(u);
    metal::float4 _e19 = bul(a_1.y, u);
    metal::float4 _e22 = bul(a_1.x, u);
    return _e17 + (metal::float4(_e19.xy, _e22.zw) * metal::float4(-1.0, 1.0, -1.0, 1.0));
}

float kr(
    constant U& u
) {
    float _e3 = u.wb.w;
    return metal::min(_e3 * 0.76, 60.0);
}

float sdw(
    metal::float2 p_4,
    metal::float4 w,
    constant U& u
) {
    float _e2 = kr(u);
    metal::float2 a_2 = (metal::abs(p_4 - (metal::float2(w.x + w.y, w.z + w.w) * 0.5)) - (metal::float2(w.y - w.x, w.w - w.z) * 0.5)) + metal::float2(_e2);
    return (metal::length(metal::max(a_2, metal::float2(0.0))) + metal::min(metal::max(a_2.x, a_2.y), 0.0)) - _e2;
}

float sdb(
    metal::float2 p_5,
    constant U& u
) {
    metal::float4 _e1 = wl(p_5, u);
    float _e2 = sdw(p_5, _e1, u);
    return _e2;
}

metal::float2 lies(
    metal::float3 x,
    constant U& u
) {
    metal::float2 _e3 = u.S;
    metal::float2 _e9 = u.S;
    return (_e3 * 0.5) + (((x.xy - (_e9 * 0.5)) * 430.0) / metal::float2(metal::max(430.0 + x.z, 100.0)));
}

float vz(
    metal::float3 x_1,
    constant U& u
) {
    metal::float2 _e3 = u.S;
    metal::float3 _e11 = u.fwd;
    return metal::dot(x_1 - metal::float3(_e3 * 0.5, 125.0), _e11) + 125.0;
}

metal::float3 on(
    metal::float3 x_2,
    constant U& u
) {
    metal::float3 _e3 = u.eye;
    metal::float3 a_3 = x_2 - _e3;
    float _e7 = u.focal;
    metal::float3 _e10 = u.fwd;
    float k = _e7 / metal::max(metal::dot(a_3, _e10), 40.0);
    metal::float2 _e17 = u.S;
    metal::float3 _e22 = u.right;
    metal::float3 _e26 = u.up;
    return metal::float3((_e17 * 0.5) + (metal::float2(metal::dot(a_3, _e22), metal::dot(a_3, _e26)) * k), k);
}

metal::float2 nrm(
    metal::float2 p_6,
    constant U& u
) {
    metal::float2 e = metal::float2(1.5, 0.0);
    float _e6 = sdb(p_6 + e.xy, u);
    float _e9 = sdb(p_6 - e.xy, u);
    float _e13 = sdb(p_6 + e.yx, u);
    float _e16 = sdb(p_6 - e.yx, u);
    return metal::normalize(metal::float2(_e6 - _e9, _e13 - _e16) + metal::float2(0.00001));
}

metal::float3 cell(
    metal::float3 x_3,
    constant U& u
) {
    metal::float2 _e7 = u.S;
    return metal::float3((x_3.xy - metal::float2(20.0)) / (_e7 - metal::float2(40.0)), x_3.z / 250.0);
}

metal::float2 hug(
    metal::float2 v,
    metal::float2 p_7,
    float dt,
    constant U& u
) {
    metal::float4 _e3 = rest(u);
    float _e4 = sdw(p_7, _e3, u);
    if (_e4 > 0.0) {
        return metal::float2(0.0);
    }
    if (_e4 < -12.0) {
        return v;
    }
    metal::float2 e_1 = metal::float2(1.5, 0.0);
    metal::float4 _e16 = rest(u);
    float _e17 = sdw(p_7 + e_1.xy, _e16, u);
    metal::float4 _e20 = rest(u);
    float _e21 = sdw(p_7 - e_1.xy, _e20, u);
    metal::float4 _e25 = rest(u);
    float _e26 = sdw(p_7 + e_1.yx, _e25, u);
    metal::float4 _e29 = rest(u);
    float _e30 = sdw(p_7 - e_1.yx, _e29, u);
    metal::float2 n = metal::normalize(metal::float2(_e17 - _e21, _e26 - _e30) + metal::float2(0.00001));
    float k_1 = metal::smoothstep(0.0, 10.0, -(_e4));
    float un = metal::dot(v, n);
    return ((v - (un * n)) / metal::float2(1.0 + ((dt * 7.0) * (1.0 - k_1)))) + ((n * un) * ((un > 0.0) ? k_1 : 1.0));
}

float nz(
    metal::float2 p_8,
    metal::texture2d<float, metal::access::sample> NZ,
    metal::sampler rep
) {
    metal::float2 i_2 = metal::floor(p_8);
    metal::float2 f_2 = p_8 - i_2;
    metal::float4 _e20 = NZ.sample(rep, ((i_2 + ((f_2 * f_2) * (metal::float2(3.0) - (2.0 * f_2)))) + metal::float2(0.5)) / metal::float2(256.0), metal::level(0.0));
    return _e20.x;
}

metal::float3 wind(
    metal::float3 x_4,
    constant U& u,
    metal::sampler smp,
    metal::texture2d<float, metal::access::sample> src,
    metal::texture3d<float, metal::access::sample> J3_
) {
    if (VOL) {
        metal::float3 _e4 = cell(x_4, u);
        metal::float4 _e6 = J3_.sample(smp, _e4, metal::level(0.0));
        float _e13 = u.t;
        float _e23 = u.t;
        float _e34 = u.t;
        float _e44 = u.t;
        return _e6.xyz + (metal::float3(metal::sin((x_4.y * 0.021) + (_e13 * 0.31)) + metal::sin((x_4.y * 0.008) - (_e23 * 0.17)), metal::cos((x_4.x * 0.019) - (_e34 * 0.23)), metal::sin((x_4.x * 0.017) + (_e44 * 0.19)) * 0.6) * 7.0);
    }
    metal::float2 _e57 = lies(x_4, u);
    metal::float2 _e60 = u.S;
    metal::float4 _e63 = src.sample(smp, _e57 / _e60, metal::level(0.0));
    float _e76 = u.wb.z;
    return metal::float3(((_e63.xy * (430.0 + x_4.z)) / metal::float2(430.0)) * metal::exp(-(metal::abs(x_4.z - metal::clamp(_e76, 0.0, 250.0))) * 0.005), 0.0);
}
uint naga_f2u32(float value) {
    return static_cast<uint>(metal::clamp(value, 0.0, 4294967000.0));
}

uint naga_mod(uint lhs, uint rhs) {
    return lhs % metal::select(rhs, 1u, rhs == 0u);
}


struct motes_mainInput {
};
[[max_total_threads_per_threadgroup(64)]] kernel void motes_main(
  metal::uint3 id [[thread_position_in_grid]]
, constant U& u [[buffer(0)]]
, metal::sampler smp [[sampler(1)]]
, metal::texture2d<float, metal::access::sample> src [[texture(2)]]
, device type_11& P0_ [[buffer(3)]]
, metal::texture3d<float, metal::access::sample> J3_ [[texture(4)]]
) {
    P p = {};
    bool local = {};
    metal::float3 s = {};
    bool local_1 = {};
    bool local_2 = {};
    int h = 0;
    bool local_3 = {};
    uint i_3 = id.x;
    if (i_3 >= 24096u) {
        return;
    }
    P _e6 = P0_[i_3];
    p = _e6;
    uint NM = 24096u - 4096u;
    float f_3 = static_cast<float>(i_3);
    if (i_3 < NM) {
        local = i_3 >= (NM - INK);
    } else {
        local = false;
    }
    bool _e18 = local;
    if (_e18) {
        metal::float2 _e21 = u.V;
        float _e24 = u._c;
        metal::float3 V = metal::float3(_e21, _e24);
        float sp = metal::max(metal::length(V), 1.0);
        metal::float3 d = V / metal::float3(sp);
        metal::float4 _e33 = u.wb;
        metal::float3 at = _e33.xyz;
        float _e38 = u.wb.w;
        float rr = _e38 * 1.08;
        float _e48 = u._a;
        float _e56 = u._b;
        if (static_cast<float>(naga_mod(((i_3 - (NM - INK)) + INK) - naga_f2u32(_e48), INK)) < _e56) {
            metal::float3 _e60 = u.eye;
            s = metal::cross(d, metal::normalize(at - _e60));
            metal::float3 _e65 = s;
            metal::float3 _e66 = s;
            if (metal::dot(_e65, _e66) < 0.03) {
                metal::float3 _e72 = u.right;
                s = _e72;
            }
            float _e77 = u.t;
            float _e81 = hs(metal::float2(f_3 * 0.017, _e77 + 1.0));
            float x_6 = (_e81 * 2.0) - 1.0;
            metal::float3 _e92 = s;
            p.v = (d * metal::sqrt(1.0 - (x_6 * x_6))) + (metal::normalize(_e92) * x_6);
            p.o = 1.0;
            float _e101 = u.t;
            float _e105 = hs(metal::float2(_e101, f_3 * 0.023));
            float _e116 = hs(metal::float2(f_3 * 0.0113, 9.0));
            p.r = metal::float2(0.35 + (1.5 * metal::pow(_e105, 1.6)), _e116);
            float _e121 = p.r.x;
            p.l = _e121;
            p.k = 1.0;
        }
        float _e125 = p.l;
        if (_e125 <= 0.0) {
            return;
        }
        float _e129 = p.o;
        if (_e129 > 0.5) {
            metal::float3 _e133 = p.v;
            float _e139 = u.wb.w;
            float _e143 = u.dt;
            metal::float3 o = metal::normalize(_e133 - (d * metal::min(((sp * 0.34) / _e139) * _e143, 0.6)));
            if (metal::dot(o, d) > -0.08) {
                local_1 = sp > 90.0;
            } else {
                local_1 = false;
            }
            bool _e158 = local_1;
            if (_e158) {
                metal::float4 _e167 = rest(u);
                float _e168 = sdw(at.xy, _e167, u);
                float _e174 = u.wb.w;
                local_2 = metal::min(metal::min(at.z, 250.0 - at.z), -(_e168)) > (-(_e174) * 0.3);
            } else {
                local_2 = false;
            }
            bool _e180 = local_2;
            if (_e180) {
                p.v = o;
                p.p = at + (o * rr);
                metal::float3 _e187 = p.p;
                float _e189 = sdb(_e187.xy, u);
                p.e = metal::smoothstep(0.0, 9.0, -(_e189));
                P _e196 = p;
                P0_[i_3] = _e196;
                return;
            }
            p.o = 0.0;
            metal::float3 k_2 = o - (d * metal::dot(o, d));
            float _e206 = u.t;
            float _e208 = hs(metal::float2(f_3 * 0.029, _e206));
            float _e219 = u.dt;
            p.p = (at + ((k_2 / metal::float3(metal::max(metal::length(k_2), 0.2))) * rr)) - ((V * _e219) * _e208);
            metal::float3 _e224 = p.p;
            metal::float3 _e225 = wind(_e224, u, smp, src, J3_);
            metal::float3 _e227 = p.p;
            float _e230 = u.dt;
            p.p = _e227 - ((_e225 * _e230) * (1.0 - _e208));
            p.v = _e225;
            if (metal::dot(o, d) < -0.6) {
                float _e242 = p.l;
                p.l = metal::min(_e242, 0.3);
            }
        } else {
            metal::float3 _e247 = p.p;
            metal::float3 _e248 = wind(_e247, u, smp, src, J3_);
            p.v = _e248;
        }
        float _e250 = p.l;
        float _e253 = u.dt;
        p.l = _e250 - _e253;
    } else {
        if (i_3 < NM) {
            float _e257 = p.l;
            float _e260 = u.dt;
            p.l = _e257 - _e260;
            float _e263 = p.l;
            if (_e263 <= 0.0) {
                float _e270 = u.t;
                float _e274 = hs(metal::float2(f_3 * 0.013, _e270 + 1.0));
                float _e277 = u.t;
                float _e283 = hs(metal::float2(_e277 + 3.0, f_3 * 0.017));
                float _e288 = u.t;
                float _e292 = hs(metal::float2(f_3 * 0.0191, _e288 + 7.0));
                metal::float3 r = metal::float3(_e274, _e283, _e292);
                metal::float2 _e298 = u.S;
                p.p = metal::float3(metal::float2(20.0) + (r.xy * (_e298 - metal::float2(40.0))), 8.0 + (r.z * 234.0));
                p.v = metal::float3(0.0);
                float _e320 = hs(metal::float2(f_3 * 0.031, 2.0));
                p.l = 5.0 + (9.0 * _e320);
                float _e330 = hs(metal::float2(f_3 * 0.0071, 7.0));
                p.k = _e330;
                float _e333 = p.l;
                float _e338 = hs(metal::float2(f_3 * 0.0113, 9.0));
                p.r = metal::float2(_e333, _e338);
            }
            metal::float3 _e342 = p.v;
            metal::float3 _e344 = p.p;
            metal::float3 _e345 = wind(_e344, u, smp, src, J3_);
            float _e347 = p.k;
            float _e354 = u.t;
            float _e358 = p.k;
            float _e371 = u.dt;
            p.v = metal::mix(_e342, (_e345 * metal::mix(0.55, 1.0, _e347)) + metal::float3(0.0, 0.0, metal::sin((_e354 * 0.23) + (_e358 * 40.0)) * 2.5), 1.0 - metal::exp(-(_e371) * 9.0));
        } else {
            uint2 loop_bound = uint2(4294967295u);
            bool loop_init = true;
            while(true) {
                if (metal::all(loop_bound == uint2(0u))) { break; }
                loop_bound -= uint2(loop_bound.y == 0u, 1u);
                if (!loop_init) {
                    int _e543 = h;
                    h = as_type<int>(as_type<uint>(_e543) + as_type<uint>(1));
                }
                loop_init = false;
                int _e381 = h;
                float _e384 = u.nh;
                if (_e381 < naga_f2i32(_e384)) {
                } else {
                    break;
                }
                {
                    int _e389 = h;
                    metal::float4 a_4 = u.H.inner[as_type<int>(as_type<uint>(_e389) * as_type<uint>(2))];
                    int _e396 = h;
                    metal::float4 b = u.H.inner[as_type<int>(as_type<uint>(as_type<int>(as_type<uint>(_e396) * as_type<uint>(2))) + as_type<uint>(1))];
                    uint j = naga_mod(((i_3 - NM) + 4096u) - naga_f2u32(b.z), 4096u);
                    if (static_cast<float>(j) < (a_4.w * 0.5)) {
                        float _e420 = u.t;
                        float _e422 = hs(metal::float2(f_3 * 0.37, _e420));
                        float _e425 = u.t;
                        float _e429 = hs(metal::float2(_e425, f_3 * 0.53));
                        float _e434 = u.t;
                        float _e438 = hs(metal::float2(f_3 * 0.71, _e434 + 5.0));
                        metal::float3 r_1 = metal::float3(_e422, _e429, _e438);
                        float an = metal::atan2(-(b.y), -(b.x)) + ((r_1.x - 0.5) * ((metal::dot(b.xy, b.xy) < 0.1) ? 6.283 : 2.7));
                        float sp_1 = (40.0 + ((r_1.y * r_1.y) * 900.0)) * a_4.z;
                        float _e470 = u.wb.z;
                        float z = metal::clamp(_e470, 8.0, 242.0);
                        metal::float2 _e478 = u.S;
                        metal::float2 _e490 = u.S;
                        p.p = metal::float3(((((a_4.xy - (_e478 * 0.5)) * (430.0 + z)) / metal::float2(430.0)) + (_e490 * 0.5)) - (b.xy * 12.0), z);
                        metal::float2 _e506 = u.V;
                        float _e514 = u.t;
                        float _e518 = hs(metal::float2(f_3 * 0.19, _e514 + 2.0));
                        p.v = metal::float3((metal::float2(metal::cos(an), metal::sin(an)) * sp_1) + (_e506 * 0.12), ((_e518 - 0.5) * sp_1) * 0.8);
                        p.l = 0.35 + (r_1.z * 0.95);
                        p.k = 0.5 + (0.5 * r_1.x);
                        float _e539 = p.l;
                        p.r = metal::float2(_e539, r_1.y);
                    }
                }
            }
            float _e546 = p.l;
            float _e549 = u.dt;
            p.l = _e546 - _e549;
            metal::float3 _e553 = p.v;
            metal::float3 _e555 = p.p;
            metal::float3 _e556 = wind(_e555, u, smp, src, J3_);
            float _e559 = u.dt;
            p.v = metal::mix(_e553, _e556, 1.0 - metal::exp(-(_e559) * 2.6));
        }
    }
    metal::float3 _e568 = p.p;
    metal::float3 _e570 = p.v;
    float _e573 = u.dt;
    p.p = _e568 + (_e570 * _e573);
    metal::float3 _e577 = p.p;
    metal::float4 _e580 = u.wb;
    metal::float3 d_1 = _e577 - _e580.xyz;
    float l = metal::length(d_1);
    float _e587 = u.wb.w;
    if (l < (_e587 * 1.03)) {
        metal::float4 _e594 = u.wb;
        float _e603 = u.wb.w;
        p.p = _e594.xyz + (((d_1 / metal::float3(metal::max(l, 0.01))) * _e603) * 1.03);
    }
    metal::float3 _e609 = p.p;
    float _e611 = sdb(_e609.xy, u);
    if (_e611 > -6.0) {
        metal::float3 _e615 = p.p;
        metal::float2 _e617 = nrm(_e615.xy, u);
        metal::float3 _e619 = p.v;
        float ou = metal::dot(_e619.xy, _e617);
        if (i_3 >= NM) {
            local_3 = ou > 0.0;
        } else {
            local_3 = false;
        }
        bool _e628 = local_3;
        if (_e628) {
            float _e631 = p.l;
            p.l = metal::min(_e631, 0.12);
            metal::float3 _e635 = p.v;
            p.v = _e635 * 0.5;
        }
        metal::float3 _e639 = p.p;
        p.p = _e639 - metal::float3(_e617 * metal::max(_e611 + 3.0, 0.0), 0.0);
        metal::float3 _e649 = p.v;
        p.v = _e649 - metal::float3(_e617 * metal::max(ou, 0.0), 0.0);
    }
    float _e660 = p.p[2];
    p.p[2] = metal::clamp(_e660, 5.0, 245.0);
    p.e = metal::smoothstep(0.0, 9.0, -(_e611));
    P _e671 = p;
    P0_[i_3] = _e671;
    return;
}

}

// ===== scene =====
namespace n_scene {


struct type_4 {
    metal::float4 inner[4];
};
struct type_5 {
    metal::float4 inner[8];
};
struct type_6 {
    metal::float4 inner[64];
};
struct U {
    metal::float2 S;
    float t;
    float dt;
    metal::packed_float3 B;
    float fl;
    metal::float2 Q;
    metal::float2 V;
    metal::float4 O0_;
    metal::float4 O1_;
    metal::float4 O2_;
    metal::packed_float3 A;
    float gz;
    metal::packed_float3 C;
    float sd;
    metal::float2 Z;
    float ce;
    float dk;
    float held;
    float calm;
    float nh;
    float pad;
    type_4 G;
    type_4 GV;
    type_4 J;
    type_5 H;
    type_6 D;
    metal::packed_float3 eye;
    float focal;
    metal::packed_float3 right;
    float _a;
    metal::packed_float3 up;
    float _b;
    metal::packed_float3 fwd;
    float _c;
    metal::float4 wb;
    type_4 GS;
    type_4 JW;
    metal::float4 MA;
    metal::float4 MC;
};
struct V {
    metal::float4 p;
    metal::float2 v;
    char _pad2[8];
};
constant uint INK = 8000u;
constant bool VOL = true;

float hs(
    metal::float2 p
) {
    return metal::fract(metal::sin(metal::dot(p, metal::float2(41.3, 289.1))) * 43758.5);
}

float ns(
    metal::float2 p_1
) {
    metal::float2 f = {};
    metal::float2 i_7 = metal::floor(p_1);
    f = metal::fract(p_1);
    metal::float2 _e4 = f;
    metal::float2 _e5 = f;
    metal::float2 _e7 = f;
    f = (_e4 * _e5) * (metal::float2(3.0) - (2.0 * _e7));
    float _e14 = hs(i_7);
    float _e19 = hs(i_7 + metal::float2(1.0, 0.0));
    float _e21 = f.x;
    float _e27 = hs(i_7 + metal::float2(0.0, 1.0));
    float _e32 = hs(i_7 + metal::float2(1.0, 1.0));
    float _e34 = f.x;
    float _e37 = f.y;
    return metal::mix(metal::mix(_e14, _e19, _e21), metal::mix(_e27, _e32, _e34), _e37);
}

int naga_f2i32(float value) {
    return static_cast<int>(metal::clamp(value, -2147483600.0, 2147483500.0));
}

metal::float4 bul(
    float a,
    constant U& u
) {
    float x_5 = metal::clamp(a, 0.0, 1.0) * 63.0;
    int i_8 = naga_f2i32(metal::floor(x_5));
    float f_1 = metal::fract(x_5);
    metal::float4 a0_ = u.D.inner[metal::max(as_type<int>(as_type<uint>(i_8) - as_type<uint>(1)), 0)];
    metal::float4 a1_ = u.D.inner[i_8];
    metal::float4 a2_ = u.D.inner[metal::min(as_type<int>(as_type<uint>(i_8) + as_type<uint>(1)), 63)];
    metal::float4 a3_ = u.D.inner[metal::min(as_type<int>(as_type<uint>(i_8) + as_type<uint>(2)), 63)];
    return a1_ + ((0.5 * f_1) * ((a2_ - a0_) + (f_1 * (((((2.0 * a0_) - (5.0 * a1_)) + (4.0 * a2_)) - a3_) + (f_1 * (((3.0 * (a1_ - a2_)) + a3_) - a0_))))));
}

metal::float4 rest(
    constant U& u
) {
    float _e3 = u.S.x;
    float _e9 = u.S.y;
    return metal::float4(20.0, _e3 - 20.0, 20.0, _e9 - 20.0);
}

metal::float4 wl(
    metal::float2 p_2,
    constant U& u
) {
    float _e3 = u.pad;
    if (_e3 < 0.5) {
        metal::float4 _e6 = rest(u);
        return _e6;
    }
    metal::float2 _e12 = u.S;
    metal::float2 a_1 = (p_2 - metal::float2(20.0)) / (_e12 - metal::float2(40.0));
    metal::float4 _e17 = rest(u);
    metal::float4 _e19 = bul(a_1.y, u);
    metal::float4 _e22 = bul(a_1.x, u);
    return _e17 + (metal::float4(_e19.xy, _e22.zw) * metal::float4(-1.0, 1.0, -1.0, 1.0));
}

float kr(
    constant U& u
) {
    float _e3 = u.wb.w;
    return metal::min(_e3 * 0.76, 60.0);
}

float sdw(
    metal::float2 p_3,
    metal::float4 w_1,
    constant U& u
) {
    float _e2 = kr(u);
    metal::float2 a_2 = (metal::abs(p_3 - (metal::float2(w_1.x + w_1.y, w_1.z + w_1.w) * 0.5)) - (metal::float2(w_1.y - w_1.x, w_1.w - w_1.z) * 0.5)) + metal::float2(_e2);
    return (metal::length(metal::max(a_2, metal::float2(0.0))) + metal::min(metal::max(a_2.x, a_2.y), 0.0)) - _e2;
}

float sdb(
    metal::float2 p_4,
    constant U& u
) {
    metal::float4 _e1 = wl(p_4, u);
    float _e2 = sdw(p_4, _e1, u);
    return _e2;
}

metal::float2 lies(
    metal::float3 x,
    constant U& u
) {
    metal::float2 _e3 = u.S;
    metal::float2 _e9 = u.S;
    return (_e3 * 0.5) + (((x.xy - (_e9 * 0.5)) * 430.0) / metal::float2(metal::max(430.0 + x.z, 100.0)));
}

float vz(
    metal::float3 x_1,
    constant U& u
) {
    metal::float2 _e3 = u.S;
    metal::float3 _e11 = u.fwd;
    return metal::dot(x_1 - metal::float3(_e3 * 0.5, 125.0), _e11) + 125.0;
}

metal::float3 on(
    metal::float3 x_2,
    constant U& u
) {
    metal::float3 _e3 = u.eye;
    metal::float3 a_3 = x_2 - _e3;
    float _e7 = u.focal;
    metal::float3 _e10 = u.fwd;
    float k_1 = _e7 / metal::max(metal::dot(a_3, _e10), 40.0);
    metal::float2 _e17 = u.S;
    metal::float3 _e22 = u.right;
    metal::float3 _e26 = u.up;
    return metal::float3((_e17 * 0.5) + (metal::float2(metal::dot(a_3, _e22), metal::dot(a_3, _e26)) * k_1), k_1);
}

metal::float2 nrm(
    metal::float2 p_5,
    constant U& u
) {
    metal::float2 e_1 = metal::float2(1.5, 0.0);
    float _e6 = sdb(p_5 + e_1.xy, u);
    float _e9 = sdb(p_5 - e_1.xy, u);
    float _e13 = sdb(p_5 + e_1.yx, u);
    float _e16 = sdb(p_5 - e_1.yx, u);
    return metal::normalize(metal::float2(_e6 - _e9, _e13 - _e16) + metal::float2(0.00001));
}

metal::float3 cell(
    metal::float3 x_3,
    constant U& u
) {
    metal::float2 _e7 = u.S;
    return metal::float3((x_3.xy - metal::float2(20.0)) / (_e7 - metal::float2(40.0)), x_3.z / 250.0);
}

metal::float2 hug(
    metal::float2 v,
    metal::float2 p_6,
    float dt,
    constant U& u
) {
    metal::float4 _e3 = rest(u);
    float _e4 = sdw(p_6, _e3, u);
    if (_e4 > 0.0) {
        return metal::float2(0.0);
    }
    if (_e4 < -12.0) {
        return v;
    }
    metal::float2 e_2 = metal::float2(1.5, 0.0);
    metal::float4 _e16 = rest(u);
    float _e17 = sdw(p_6 + e_2.xy, _e16, u);
    metal::float4 _e20 = rest(u);
    float _e21 = sdw(p_6 - e_2.xy, _e20, u);
    metal::float4 _e25 = rest(u);
    float _e26 = sdw(p_6 + e_2.yx, _e25, u);
    metal::float4 _e29 = rest(u);
    float _e30 = sdw(p_6 - e_2.yx, _e29, u);
    metal::float2 n_2 = metal::normalize(metal::float2(_e17 - _e21, _e26 - _e30) + metal::float2(0.00001));
    float k_2 = metal::smoothstep(0.0, 10.0, -(_e4));
    float un = metal::dot(v, n_2);
    return ((v - (un * n_2)) / metal::float2(1.0 + ((dt * 7.0) * (1.0 - k_2)))) + ((n_2 * un) * ((un > 0.0) ? k_2 : 1.0));
}

float nz(
    metal::float2 p_7,
    metal::texture2d<float, metal::access::sample> NZ,
    metal::sampler rep
) {
    metal::float2 i_9 = metal::floor(p_7);
    metal::float2 f_2 = p_7 - i_9;
    metal::float4 _e20 = NZ.sample(rep, ((i_9 + ((f_2 * f_2) * (metal::float2(3.0) - (2.0 * f_2)))) + metal::float2(0.5)) / metal::float2(256.0), metal::level(0.0));
    return _e20.x;
}

float ln(
    float x_4,
    float s_1,
    float w_2
) {
    float f_3 = metal::abs(metal::fract((x_4 / s_1) + 0.5) - 0.5) * s_1;
    return metal::smoothstep(w_2, w_2 * 0.35, f_3);
}

metal::float3 dir(
    metal::float2 p_8,
    constant U& u
) {
    metal::float3 _e3 = u.fwd;
    float _e6 = u.focal;
    metal::float3 _e10 = u.right;
    float _e15 = u.S.x;
    metal::float3 _e23 = u.up;
    float _e28 = u.S.y;
    return ((_e3 * _e6) + (_e10 * (p_8.x - (_e15 * 0.5)))) + (_e23 * (p_8.y - (_e28 * 0.5)));
}

metal::float2 scr(
    metal::float2 v_1,
    constant U& u
) {
    metal::float3 _e5 = u.right;
    metal::float3 _e11 = u.up;
    return metal::float2(metal::dot(metal::float3(v_1, 0.0), _e5), metal::dot(metal::float3(v_1, 0.0), _e11));
}

metal::float3 side(
    metal::float2 o_1,
    metal::float2 d0_,
    metal::float4 w_3,
    float s_2,
    constant U& u
) {
    float t = {};
    bool local_11 = {};
    metal::float2 n = {};
    bool local_12 = {};
    metal::float2 d_1 = metal::select(d0_, metal::float2(0.0001), metal::abs(d0_) < metal::float2(0.0001));
    metal::float2 c_1 = metal::float2(w_3.x + w_3.y, w_3.z + w_3.w) * 0.5;
    metal::float2 h = metal::float2(w_3.y - w_3.x, w_3.w - w_3.z) * 0.5;
    float _e29 = kr(u);
    metal::float2 a_4 = (c_1 - o_1) / d_1;
    metal::float2 b = metal::abs(h / d_1);
    metal::float2 f_4 = a_4 + (s_2 * b);
    t = (s_2 > 0.0) ? metal::min(f_4.x, f_4.y) : metal::max(f_4.x, f_4.y);
    if (s_2 < 0.0) {
        float _e50 = t;
        local_11 = _e50 > metal::min(a_4.x + b.x, a_4.y + b.y);
    } else {
        local_11 = false;
    }
    bool _e60 = local_11;
    if (_e60) {
        return metal::float3(1000000000.0, 0.0, 0.0);
    }
    float _e65 = t;
    metal::float2 e_3 = (o_1 + (d_1 * _e65)) - c_1;
    float _e78 = t;
    n = (f_4.x == _e78) ? metal::float2(metal::sign(e_3.x), 0.0) : metal::float2(0.0, metal::sign(e_3.y));
    metal::float2 z_1 = (metal::abs(e_3) - h) + metal::float2(_e29);
    if (z_1.x > 0.0) {
        local_12 = z_1.y > 0.0;
    } else {
        local_12 = false;
    }
    bool _e95 = local_12;
    if (_e95) {
        metal::float2 r = (o_1 - c_1) - (metal::sign(e_3) * (h - metal::float2(_e29)));
        float A = metal::dot(d_1, d_1);
        float B = metal::dot(r, d_1);
        float q = (B * B) - (A * (metal::dot(r, r) - (_e29 * _e29)));
        if (q < 0.0) {
            float _e112 = t;
            metal::float2 _e117 = n;
            return metal::float3((s_2 < 0.0) ? 1000000000.0 : _e112, _e117);
        }
        t = (-(B) + (s_2 * metal::sqrt(q))) / A;
        float _e124 = t;
        n = (r + (d_1 * _e124)) / metal::float2(_e29);
    }
    float _e129 = t;
    metal::float2 _e130 = n;
    return metal::float3(_e129, _e130);
}

metal::float2 tank(
    metal::float3 o_2,
    metal::float3 d,
    float w_4,
    float tu,
    constant U& u,
    metal::sampler smp,
    metal::texture2d<float, metal::access::sample> K,
    metal::texture2d<float, metal::access::sample> NZ,
    metal::sampler rep
) {
    metal::float3 e = {};
    bool local_13 = {};
    bool local_14 = {};
    float I_1 = 0.0;
    float c = 0.3;
    metal::float2 g = {};
    metal::float3 n_1 = {};
    int i_4 = 0;
    float zb = (d.z > 0.0) ? ((250.0 - o_2.z) / metal::max(d.z, 0.0001)) : (-(o_2.z) / metal::min(d.z, -0.0001));
    metal::float4 _e23 = rest(u);
    metal::float3 _e25 = side(o_2.xy, d.xy, _e23, 1.0, u);
    e = _e25;
    float _e29 = u.pad;
    if (_e29 > 0.5) {
        float _e37 = e.x;
        metal::float4 _e41 = wl(o_2.xy + (d.xy * metal::min(_e37, zb)), u);
        metal::float3 _e43 = side(o_2.xy, d.xy, _e41, 1.0, u);
        e = _e43;
    }
    float _e45 = e.x;
    bool back = zb <= _e45;
    if (back) {
        local_13 = d.z <= 0.0;
    } else {
        local_13 = false;
    }
    bool nf = local_13;
    float _e57 = u.fwd[2];
    float fb = 1.0 - metal::smoothstep(-0.35, 0.35, _e57);
    if (nf) {
        local_14 = fb <= 0.0;
    } else {
        local_14 = false;
    }
    bool _e68 = local_14;
    if (_e68) {
        return metal::float2(0.04, 0.3);
    }
    float _e73 = e.x;
    metal::float3 h_1 = o_2 + (d * metal::min(_e73, zb));
    metal::float2 _e84 = u.S;
    g = h_1.xy - (_e84 * 0.5);
    n_1 = metal::float3(0.0, 0.0, nf ? 1.0 : -1.0);
    if (!(back)) {
        metal::float3 _e97 = e;
        n_1 = metal::float3(-(_e97.yz), 0.0);
        float _e103 = g.x;
        float _e108 = g.y;
        float _e111 = n_1.x;
        float _e114 = n_1.y;
        g = (metal::abs(_e111) > metal::abs(_e114)) ? metal::float2(h_1.z, _e108) : metal::float2(_e103, h_1.z);
    }
    metal::float4 _e120 = u.wb;
    metal::float3 L = _e120.xyz - h_1;
    float dl = metal::length(L);
    metal::float3 _e126 = n_1;
    float lit = metal::max(metal::dot(L / metal::float3(dl), _e126), 0.0) / (1.0 + ((dl * dl) * 0.00006));
    float mo = metal::mix(metal::smoothstep(4.0, 70.0, h_1.z), 1.0, fb);
    float _e143 = g.x;
    float _e145 = ln(_e143, 44.0, w_4);
    float _e147 = g.y;
    float _e149 = ln(_e147, 44.0, w_4);
    float gr = metal::max(_e145, _e149);
    float _e152 = g.x;
    float _e156 = ln(_e152, 11.0, w_4 * 0.7);
    float _e158 = g.y;
    float _e162 = ln(_e158, 11.0, w_4 * 0.7);
    float mi = metal::max(_e156, _e162);
    float _e169 = vz(h_1, u);
    I_1 = ((((gr * (0.06 + (lit * 0.82))) * metal::exp(-(metal::max(_e169, -60.0)) * 0.0022)) * mo) + (((mi * lit) * 0.1) * mo)) + (lit * 0.072);
    float _e186 = I_1;
    metal::float3 _e192 = n_1;
    float _e214 = sdb(h_1.xy, u);
    I_1 = _e186 + (tu * (((((gr * 0.045) * mo) + 0.022) + (0.032 * metal::max(metal::dot(_e192, metal::float3(-0.35, -0.8, -0.48)), 0.0))) + (0.13 * metal::exp(-(metal::max(back ? -(_e214) : metal::min(250.0 - h_1.z, h_1.z + ((1.0 - fb) * 400.0)), 0.0)) * 0.1))));
    if (back) {
        metal::float4 _e231 = u.wb;
        metal::float2 r_1 = h_1.xy - _e231.xy;
        float bd = metal::length(r_1);
        float an = metal::atan2(r_1.y, r_1.x);
        float _e243 = u.t;
        float _e248 = u.t;
        float _e254 = nz((h_1.xy * 0.0085) + metal::float2(_e243 * 0.05, -(_e248) * 0.03), NZ, rep);
        float _e262 = u.t;
        float _e267 = nz((h_1.xy * 0.021) - metal::float2(_e262 * 0.04), NZ, rep);
        float _e276 = u.B[2];
        float _e280 = u.B[2];
        float _e296 = u.t;
        float pr = (((_e254 * 3.4) + (_e267 * 1.1)) + (4.6 * metal::exp((-(bd) * bd) / ((_e276 * _e280) * 7.0)))) + ((0.16 * metal::sin(((an * 3.0) + (bd * 0.045)) - (_e296 * 2.0))) * metal::exp(-(bd) * 0.008));
        float iso = metal::smoothstep(0.08, 0.025, metal::abs(metal::fract(pr * 2.2) - 0.5));
        float _e318 = I_1;
        I_1 = _e318 + (iso * (0.042 + (lit * 0.62)));
        float _e325 = c;
        c = _e325 + (iso * 0.5);
        if (!(nf)) {
            float _e330 = I_1;
            metal::float2 _e336 = u.S;
            metal::float4 _e339 = K.sample(smp, h_1.xy / _e336, metal::level(0.0));
            I_1 = _e330 + (_e339.z * (0.34 + (lit * 0.8)));
        }
        float _e353 = u.B[2];
        float _e359 = u.B[2];
        metal::float2 z_2 = (r_1 - (metal::float2(0.5, 0.75) * _e353)) / metal::float2(_e359);
        float _e362 = I_1;
        I_1 = _e362 + (metal::exp(-(metal::dot(z_2, z_2)) * 2.6) * 0.16);
    }
    if (nf) {
        float _e371 = I_1;
        I_1 = metal::mix(0.04, _e371, fb);
        float _e374 = c;
        c = metal::mix(0.3, _e374, fb);
    }
    uint2 loop_bound = uint2(4294967295u);
    bool loop_init = true;
    while(true) {
        if (metal::all(loop_bound == uint2(0u))) { break; }
        loop_bound -= uint2(loop_bound.y == 0u, 1u);
        if (!loop_init) {
            int _e417 = i_4;
            i_4 = as_type<int>(as_type<uint>(_e417) + as_type<uint>(1));
        }
        loop_init = false;
        int _e379 = i_4;
        if (_e379 < 4) {
        } else {
            break;
        }
        {
            int _e384 = i_4;
            metal::float4 j_1 = u.J.inner[_e384];
            if (j_1.w > 0.0) {
                float _e390 = I_1;
                I_1 = _e390 + (((j_1.w * metal::exp(-(j_1.z) * 4.6)) * metal::exp(-(metal::abs(metal::length(h_1 - metal::float3(j_1.xy, 0.0)) - (j_1.z * 820.0))) * 0.09)) * 0.15);
            }
        }
    }
    float _e419 = I_1;
    float _e420 = c;
    return metal::float2(_e419, _e420);
}

metal::float3 jel(
    metal::float2 w_5,
    float z,
    constant U& u,
    metal::sampler smp,
    metal::texture2d<float, metal::access::sample> F,
    metal::texture2d<float, metal::access::sample> NZ,
    metal::sampler rep
) {
    float en_1 = {};
    int i_5 = 0;
    metal::float2 S = u.S;
    metal::float3 B_1 = u.B;
    metal::float2 gz = metal::float2(8.4, 6.0);
    float row = metal::floor(w_5.y / gz.y);
    float sh = metal::abs(metal::fmod(row, 2.0)) * 0.5;
    metal::float2 cc = metal::float2((metal::floor((w_5.x / gz.x) + sh) + 0.5) - sh, row + 0.5) * gz;
    metal::float4 fl = F.sample(smp, cc / S, metal::level(0.0));
    float rr = metal::length(cc - B_1.xy);
    float _e46 = u.t;
    float _e51 = u.t;
    float _e59 = nz((cc * metal::float2(0.0075, 0.0125)) + metal::float2(_e46 * 0.13, metal::sin(_e51 * 0.11) * 1.5), NZ, rep);
    float _e68 = u.t;
    float _e73 = u.t;
    float _e78 = nz((cc * metal::float2(0.02, 0.034)) - metal::float2(_e68 * 0.2, _e73 * 0.06), NZ, rep);
    float cur = metal::smoothstep(0.6, 0.88, (_e59 * 0.72) + (_e78 * 0.36));
    en_1 = ((fl.z * 0.92) + (cur * (0.28 + (0.3 * metal::exp(-(rr) * 0.006))))) + (metal::exp(-(metal::max(rr - B_1.z, 0.0)) * 0.05) * 0.32);
    uint2 loop_bound_1 = uint2(4294967295u);
    bool loop_init_1 = true;
    while(true) {
        if (metal::all(loop_bound_1 == uint2(0u))) { break; }
        loop_bound_1 -= uint2(loop_bound_1.y == 0u, 1u);
        if (!loop_init_1) {
            int _e148 = i_5;
            i_5 = as_type<int>(as_type<uint>(_e148) + as_type<uint>(1));
        }
        loop_init_1 = false;
        int _e112 = i_5;
        if (_e112 < 4) {
        } else {
            break;
        }
        {
            int _e117 = i_5;
            metal::float4 j_2 = u.J.inner[_e117];
            if (j_2.w > 0.0) {
                float _e123 = en_1;
                en_1 = _e123 + (((j_2.w * metal::exp(-(j_2.z) * 2.2)) * metal::exp(-(metal::abs(metal::length(cc - j_2.xy) - (j_2.z * 620.0))) * 0.03)) * 0.3);
            }
        }
    }
    float _e150 = en_1;
    float _e166 = sdb((S * 0.5) + (((cc - (S * 0.5)) * (430.0 + z)) / metal::float2(430.0)), u);
    en_1 = metal::clamp(_e150, 0.0, 1.25) * metal::smoothstep(2.0, 52.0, -(_e166));
    float _e172 = en_1;
    float m1_ = metal::min(_e172, 1.0);
    metal::float2 ve = fl.xy;
    metal::float2 di = metal::normalize(metal::float2(150.0, -45.0) + (ve * ((ve.x >= -150.0) ? 1.0 : -1.0)));
    metal::float2 qq = w_5 - cc;
    float al = metal::abs(metal::dot(qq, di));
    float ac = metal::abs(metal::dot(qq, metal::float2(-(di.y), di.x)));
    float tk = metal::mix(0.45, 2.45, m1_);
    float lg = metal::mix(1.0, 4.7, m1_);
    float _e214 = en_1;
    float ms = (metal::smoothstep(lg + 0.4, lg - 0.4, al) * metal::smoothstep(tk + 0.5, tk - 0.35, ac)) * metal::smoothstep(0.05, 0.13, _e214);
    float _e219 = en_1;
    float _e227 = en_1;
    return metal::float3(ms * (0.15 + (0.46 * metal::min(_e219, 1.05))), ms, metal::smoothstep(0.7, 0.28, _e227));
}

metal::float4 jel3_(
    metal::float2 g_1,
    metal::float3 X,
    float k,
    float kn,
    constant U& u,
    metal::sampler smp,
    metal::texture3d<float, metal::access::sample> J3_,
    metal::texture2d<float, metal::access::sample> NZ,
    metal::sampler rep
) {
    bool local_15 = {};
    float en_2 = {};
    int i_6 = 0;
    metal::float2 gz_1 = metal::float2(8.4, 6.0);
    metal::float2 gg = g_1 + (metal::float2(3.1, 2.3) * kn);
    float row_1 = metal::floor(gg.y / gz_1.y);
    float sh_1 = metal::abs(metal::fmod(row_1, 2.0)) * 0.5;
    metal::float2 qq_1 = gg - (metal::float2((metal::floor((gg.x / gz_1.x) + sh_1) + 0.5) - sh_1, row_1 + 0.5) * gz_1);
    metal::float3 _e36 = u.right;
    metal::float3 _e41 = u.up;
    metal::float3 c_2 = X - (((_e36 * qq_1.x) + (_e41 * qq_1.y)) * k);
    float _e48 = sdb(c_2.xy, u);
    float wall = -(_e48);
    float gl = metal::min(c_2.z, 250.0 - c_2.z);
    if (!((wall < 3.0))) {
        local_15 = gl < 1.0;
    } else {
        local_15 = true;
    }
    bool _e63 = local_15;
    if (_e63) {
        return metal::float4(0.0);
    }
    metal::float3 _e68 = cell(c_2, u);
    metal::float4 fl_1 = J3_.sample(smp, _e68, metal::level(0.0));
    float main_ = (kn == 0.0) ? 1.0 : 0.3;
    metal::float4 _e78 = u.wb;
    float rr_1 = metal::length(c_2 - _e78.xyz);
    metal::float2 n0_ = c_2.xy + (c_2.z * metal::float2(0.9, 0.6));
    float _e95 = u.t;
    float _e100 = u.t;
    float _e108 = nz((n0_ * metal::float2(0.0065, 0.0105)) + metal::float2(_e95 * 0.13, metal::sin(_e100 * 0.11) * 1.5), NZ, rep);
    float _e117 = u.t;
    float _e122 = u.t;
    float _e127 = nz((n0_ * metal::float2(0.017, 0.029)) - metal::float2(_e117 * 0.2, _e122 * 0.06), NZ, rep);
    float cur_1 = metal::smoothstep(0.6, 0.88, (_e108 * 0.72) + (_e127 * 0.36));
    float _e151 = u.wb.w;
    en_2 = (((fl_1.w * 0.92) + ((cur_1 * (0.28 + (0.3 * metal::exp(-(rr_1) * 0.005)))) * main_)) + (metal::exp(-(metal::max(rr_1 - _e151, 0.0)) * 0.042) * 0.32)) * metal::smoothstep(3.0, 40.0, wall);
    uint2 loop_bound_2 = uint2(4294967295u);
    bool loop_init_2 = true;
    while(true) {
        if (metal::all(loop_bound_2 == uint2(0u))) { break; }
        loop_bound_2 -= uint2(loop_bound_2.y == 0u, 1u);
        if (!loop_init_2) {
            int _e229 = i_6;
            i_6 = as_type<int>(as_type<uint>(_e229) + as_type<uint>(1));
        }
        loop_init_2 = false;
        int _e169 = i_6;
        if (_e169 < 4) {
        } else {
            break;
        }
        {
            int _e174 = i_6;
            metal::float4 j_3 = u.J.inner[_e174];
            if (j_3.w > 0.0) {
                float _e180 = en_2;
                int _e190 = i_6;
                metal::float4 _e192 = u.JW.inner[_e190];
                float _e217 = u.fwd[2];
                en_2 = _e180 + (((((j_3.w * metal::exp(-(j_3.z) * 2.2)) * metal::exp(-(metal::abs(metal::length(c_2 - _e192.xyz) - (j_3.z * 620.0))) * 0.03)) * 0.24) * ((kn == 0.0) ? 1.0 : 0.35)) * metal::mix(1.0, 0.55, metal::smoothstep(0.0, 0.3, 1.0 - _e217)));
            }
        }
    }
    float _e231 = en_2;
    en_2 = ((0.95 * (1.0 - metal::exp(-(_e231) * 1.15))) * metal::smoothstep(3.0, 14.0, wall)) * metal::smoothstep(1.0, 14.0, gl);
    float _e248 = en_2;
    float m1_1 = metal::min(_e248, 1.0);
    float _e251 = en_2;
    if (_e251 < 0.05) {
        return metal::float4(0.0);
    }
    metal::float3 _e259 = u.right;
    metal::float3 _e264 = u.up;
    metal::float2 ve_1 = metal::float2(metal::dot(fl_1.xyz, _e259), metal::dot(fl_1.xyz, _e264));
    metal::float2 di_1 = metal::normalize(metal::float2(150.0, -45.0) + (ve_1 * ((ve_1.x >= -150.0) ? 1.0 : -1.0)));
    float al_1 = metal::abs(metal::dot(qq_1, di_1));
    float ac_1 = metal::abs(metal::dot(qq_1, metal::float2(-(di_1.y), di_1.x)));
    float tk_1 = metal::mix(0.45, 2.45, m1_1);
    float lg_1 = metal::mix(1.0, 4.7, m1_1);
    float _e304 = en_2;
    float ms_1 = (metal::smoothstep(lg_1 + 0.4, lg_1 - 0.4, al_1) * metal::smoothstep(tk_1 + 0.5, tk_1 - 0.35, ac_1)) * metal::smoothstep(0.05, 0.13, _e304);
    float _e309 = en_2;
    float _e317 = en_2;
    return metal::float4(ms_1 * (0.15 + (0.46 * metal::min(_e309, 1.05))), ms_1, metal::smoothstep(0.7, 0.28, _e317), metal::clamp(fl_1.w * 1.6, 0.0, 1.0));
}

struct scene_vsInput {
};
struct scene_vsOutput {
    metal::float4 p [[position]];
    metal::float2 v [[user(loc0), center_perspective]];
};
vertex scene_vsOutput scene_vs(
  uint i [[vertex_id]]
) {
    metal::float2 q_1 = metal::float2(static_cast<float>((i << 1u) & 2u), static_cast<float>(i & 2u));
    const auto _tmp = V {metal::float4((q_1.x * 2.0) - 1.0, 1.0 - (q_1.y * 2.0), 0.0, 1.0), q_1};
    return scene_vsOutput { _tmp.p, _tmp.v };
}


struct scene_fsInput {
    metal::float2 v_2 [[user(loc0), center_perspective]];
};
struct scene_fsOutput {
    metal::float4 member_1 [[color(0)]];
};
fragment scene_fsOutput scene_fs(
  scene_fsInput varyings_1 [[stage_in]]
, metal::float4 p_9 [[position]]
, constant U& u [[buffer(0)]]
, metal::sampler smp [[sampler(1)]]
, metal::texture2d<float, metal::access::sample> K [[texture(2)]]
, metal::texture2d<float, metal::access::sample> F [[texture(3)]]
, metal::texture3d<float, metal::access::sample> J3_ [[texture(4)]]
, metal::texture2d<float, metal::access::sample> NZ [[texture(5)]]
, metal::sampler rep [[sampler(6)]]
) {
    const V o = { p_9, varyings_1.v_2 };
    float sd = 1000.0;
    float te = 1000000000.0;
    metal::float3 en = metal::float3(0.0);
    metal::float2 sn = metal::float2(0.0);
    bool inn = {};
    float bk0_ = -1.0;
    bool local = {};
    metal::float3 s = {};
    bool local_1 = {};
    bool local_2 = {};
    float I = 0.0;
    float C = 0.3;
    float T = {};
    float veil = 0.0;
    float G = 0.0;
    float tm = 1000000000.0;
    bool local_3 = {};
    metal::float2 w = metal::float2(0.0);
    int i_1 = 0;
    metal::float2 nn = metal::float2(0.0);
    bool local_4 = {};
    bool local_5 = {};
    int j = {};
    bool local_6 = {};
    bool local_7 = {};
    bool local_8 = {};
    bool local_9 = {};
    int i_2 = {};
    float zz = {};
    float wt = {};
    bool local_10 = {};
    int i_3 = 0;
    metal::float3 bk = {};
    float E = {};
    metal::float2 _e4 = u.S;
    metal::float2 p_10 = o.v * _e4;
    metal::float2 S_1 = u.S;
    metal::float3 B_2 = u.B;
    float R = u.wb.w;
    metal::float3 _e16 = dir(p_10, u);
    float _e20 = u.fwd[2];
    float tu_1 = metal::smoothstep(0.0, 0.05, 1.0 - _e20);
    bool fro = _e16.z > 1.0;
    if (fro) {
        float _e42 = u.eye[2];
        te = -(_e42) / _e16.z;
        metal::float3 _e48 = u.eye;
        float _e49 = te;
        en = _e48 + (_e16 * _e49);
        metal::float3 _e52 = en;
        float _e54 = sdb(_e52.xy, u);
        sd = _e54;
    }
    float _e55 = sd;
    bool face = _e55 < 0.0;
    inn = face;
    if (!(face)) {
        local = tu_1 > 0.0;
    } else {
        local = false;
    }
    bool _e67 = local;
    if (_e67) {
        metal::float3 _e70 = u.eye;
        metal::float4 _e73 = rest(u);
        metal::float3 _e75 = side(_e70.xy, _e16.xy, _e73, -1.0, u);
        s = _e75;
        float _e78 = s.x;
        if (_e78 < 100000000.0) {
            float _e83 = u.pad;
            if (_e83 > 0.5) {
                metal::float3 _e88 = u.eye;
                metal::float3 _e93 = u.eye;
                float _e97 = s.x;
                metal::float4 _e100 = wl(_e93.xy + (_e16.xy * _e97), u);
                metal::float3 _e102 = side(_e88.xy, _e16.xy, _e100, -1.0, u);
                if (_e102.x < 100000000.0) {
                    s = _e102;
                }
            }
            metal::float3 _e108 = u.eye;
            float _e110 = s.x;
            metal::float3 x_6 = _e108 + (_e16 * _e110);
            if (x_6.z > 0.0) {
                local_1 = x_6.z < 250.0;
            } else {
                local_1 = false;
            }
            bool _e122 = local_1;
            if (_e122) {
                inn = true;
                float _e125 = s.x;
                te = _e125;
                en = x_6;
                metal::float3 _e126 = s;
                sn = _e126.yz;
            }
        }
        bool _e128 = inn;
        if (!(_e128)) {
            local_2 = _e16.z < -1.0;
        } else {
            local_2 = false;
        }
        bool _e136 = local_2;
        if (_e136) {
            float _e140 = u.eye[2];
            float t_1 = (250.0 - _e140) / _e16.z;
            metal::float3 _e147 = u.eye;
            metal::float3 x_7 = _e147 + (_e16 * t_1);
            float _e151 = sdb(x_7.xy, u);
            float k_3 = -(_e151);
            if (k_3 > 0.0) {
                inn = true;
                te = t_1;
                en = x_7;
                bk0_ = k_3;
            }
        }
    }
    metal::float4 _e158 = u.wb;
    metal::float3 _e160 = on(_e158.xyz, u);
    float rs = R * _e160.z;
    metal::float2 pm = p_10 - _e160.xy;
    float d_2 = metal::length(pm);
    T = 0.85 * metal::exp(-(metal::max(d_2 - rs, 0.0)) / (rs * 1.1));
    float _e188 = u.Q.x;
    float _e193 = u.Q.x;
    metal::float2 _e196 = scr(metal::float2(metal::cos(_e188), metal::sin(_e193)), u);
    float al_2 = metal::length(_e196);
    metal::float2 an_1 = _e196 / metal::float2(metal::max(al_2, 0.001));
    float _e205 = u.Q.y;
    float qs = _e205 * al_2;
    metal::float2 ql = metal::float2(metal::dot(pm, an_1) / (1.0 + qs), metal::dot(pm, metal::float2(-(an_1.y), an_1.x)) / (1.0 - (qs * 0.6))) / metal::float2(rs);
    metal::float2 q_2 = (an_1 * ql.x) + (metal::float2(-(an_1.y), an_1.x) * ql.y);
    float r2_ = metal::dot(q_2, q_2);
    if (r2_ < 1.0) {
        float _e243 = u.focal;
        local_3 = _e160.z < (_e243 / 41.0);
    } else {
        local_3 = false;
    }
    bool _e248 = local_3;
    if (_e248) {
        float _e258 = u.focal;
        tm = (1.0 / _e160.z) - ((R * metal::sqrt(1.0 - r2_)) / _e258);
    }
    metal::float3 dn = metal::normalize(_e16);
    bool _e262 = inn;
    if (_e262) {
        float _e264 = en.z;
        float _e265 = sd;
        float e_4 = face ? -(_e265) : _e264;
        float calmly = metal::smoothstep(0.0, 26.0, e_4);
        float _e274 = u.wb.z;
        float zm = metal::clamp(_e274, 20.0, 220.0);
        metal::float3 _e280 = u.eye;
        metal::float4 _e283 = u.wb;
        metal::float3 _e288 = u.eye;
        metal::float3 _e292 = u.fwd;
        float _e296 = u.focal;
        metal::float2 _e300 = lies(_e280 + (_e16 * (metal::dot(metal::float3(_e283.xy, zm) - _e288, _e292) / _e296)), u);
        uint2 loop_bound_3 = uint2(4294967295u);
        bool loop_init_3 = true;
        while(true) {
            if (metal::all(loop_bound_3 == uint2(0u))) { break; }
            loop_bound_3 -= uint2(loop_bound_3.y == 0u, 1u);
            if (!loop_init_3) {
                int _e352 = i_1;
                i_1 = as_type<int>(as_type<uint>(_e352) + as_type<uint>(1));
            }
            loop_init_3 = false;
            int _e306 = i_1;
            if (_e306 < 4) {
            } else {
                break;
            }
            {
                int _e311 = i_1;
                metal::float4 j_4 = u.J.inner[_e311];
                if (j_4.w > 0.0) {
                    metal::float2 q_3 = _e300 - j_4.xy;
                    float l = metal::length(q_3) + 0.01;
                    float f_5 = l - (j_4.z * 820.0);
                    metal::float2 _e326 = w;
                    w = _e326 + (((((((q_3 / metal::float2(l)) * metal::sin(f_5 * 0.075)) * metal::exp(-(metal::abs(f_5)) * 0.016)) * j_4.w) * metal::exp(-(j_4.z) * 2.6)) * 12.0) * calmly);
                }
            }
        }
        metal::float2 qb = _e300 - B_2.xy;
        metal::float2 _e356 = w;
        metal::float2 _e359 = u.V;
        metal::float2 _e362 = u.V;
        w = _e356 - ((((_e359 * metal::min(1.0, 1900.0 / metal::max(metal::length(_e362), 1.0))) * 0.03) * metal::exp(-(metal::dot(qb, qb)) / ((B_2.z * B_2.z) * 4.5))) * calmly);
        if (face) {
            local_4 = e_4 < 60.0;
        } else {
            local_4 = false;
        }
        bool _e393 = local_4;
        if (_e393) {
            metal::float3 _e394 = en;
            metal::float2 _e396 = nrm(_e394.xy, u);
            nn = _e396;
        }
        metal::float2 _e397 = w;
        metal::float2 _e398 = scr(_e397, u);
        metal::float2 p1_ = p_10 + (_e398 * metal::mix(1.0, 0.45, tu_1));
        if (!((r2_ > 0.9))) {
            float _e409 = tm;
            local_5 = _e409 >= 100000000.0;
        } else {
            local_5 = true;
        }
        bool _e413 = local_5;
        if (_e413) {
            metal::float3 _e416 = u.eye;
            metal::float2 _e417 = nn;
            metal::float2 _e418 = scr(_e417, u);
            metal::float3 _e427 = dir(p1_ - ((_e418 * metal::exp(-(e_4) * 0.075)) * 9.0), u);
            metal::float2 _e430 = tank(_e416, metal::normalize(_e427), 1.25, tu_1, u, smp, K, NZ, rep);
            I = _e430.x;
            C = _e430.y;
        }
        if (VOL) {
            metal::float3 _e434 = dir(p1_, u);
            float _e438 = u.fwd[2];
            float _e450 = u.fwd[0];
            float _e462 = u.fwd[1];
            float ext = ((125.0 * metal::abs(_e438)) + (((S_1.x * 0.5) - 20.0) * metal::abs(_e450))) + (((S_1.y * 0.5) - 20.0) * metal::abs(_e462));
            float lo = 125.0 - ext;
            float gp = metal::max(62.5, (ext * 2.0) / 6.0);
            metal::float4 _e476 = u.wb;
            float _e478 = vz(_e476.xyz, u);
            float sm = metal::clamp(_e478, lo + (ext * 0.16), lo + (ext * 1.76));
            int j0_ = naga_f2i32(metal::ceil((lo - sm) / gp));
            metal::float3 _e496 = u.eye;
            metal::float3 _e500 = u.fwd;
            float d0_1 = metal::dot(metal::float3(S_1 * 0.5, 125.0) - _e496, _e500) - 125.0;
            float _e507 = u.focal;
            float km = (d0_1 + sm) / _e507;
            j = naga_f2i32(metal::floor(((lo + (2.0 * ext)) - sm) / gp));
            uint2 loop_bound_4 = uint2(4294967295u);
            bool loop_init_4 = true;
            while(true) {
                if (metal::all(loop_bound_4 == uint2(0u))) { break; }
                loop_bound_4 -= uint2(loop_bound_4.y == 0u, 1u);
                if (!loop_init_4) {
                    int _e631 = j;
                    j = as_type<int>(as_type<uint>(_e631) - as_type<uint>(1));
                }
                loop_init_4 = false;
                int _e517 = j;
                if (_e517 >= j0_) {
                } else {
                    break;
                }
                {
                    int _e519 = j;
                    float s_3 = sm + (static_cast<float>(_e519) * gp);
                    float _e526 = u.focal;
                    float k_4 = (d0_1 + s_3) / _e526;
                    metal::float3 _e530 = u.eye;
                    metal::float3 X_1 = _e530 + (_e434 * k_4);
                    if (!((X_1.z < 0.0))) {
                        local_6 = X_1.z > 250.0;
                    } else {
                        local_6 = true;
                    }
                    bool _e543 = local_6;
                    if (!(_e543)) {
                        float _e547 = tm;
                        if (k_4 > _e547) {
                            local_8 = r2_ < 0.85;
                        } else {
                            local_8 = false;
                        }
                        bool _e554 = local_8;
                        local_7 = _e554;
                    } else {
                        local_7 = true;
                    }
                    bool _e556 = local_7;
                    if (!(_e556)) {
                        metal::float4 _e561 = rest(u);
                        float _e562 = sdw(X_1.xy, _e561, u);
                        local_9 = _e562 > 18.0;
                    } else {
                        local_9 = true;
                    }
                    bool _e566 = local_9;
                    if (_e566) {
                        continue;
                    }
                    int _e573 = j;
                    metal::float4 _e575 = jel3_(((p1_ - (S_1 * 0.5)) * k_4) / metal::float2(km), X_1, km, static_cast<float>(_e573), u, smp, J3_, NZ, rep);
                    float q_4 = ((metal::smoothstep(0.0, 40.0, s_3 - lo) * metal::smoothstep(0.0, 30.0, (lo + (2.0 * ext)) - s_3)) * metal::min(metal::exp(-(metal::max(s_3, -60.0)) * 0.0026) * 1.3, 1.1)) * metal::smoothstep(1.0, 14.0, e_4 + (20.0 * tu_1));
                    float c_3 = _e575.y * metal::min(q_4, 1.0);
                    float v_2 = _e575.x * q_4;
                    float _e612 = I;
                    I = metal::max(_e612 * (1.0 - (c_3 * 0.8)), v_2);
                    float _e619 = C;
                    C = metal::mix(_e619, _e575.z, c_3);
                    float _e622 = T;
                    T = metal::max(_e622, _e575.w * c_3);
                    float _e626 = tm;
                    if (k_4 < _e626) {
                        float _e628 = veil;
                        veil = metal::max(_e628, v_2);
                    }
                }
            }
        } else {
            metal::float3 _e633 = dir(p1_, u);
            float gl_1 = metal::smoothstep(0.12, 0.45, _e633.z / metal::length(_e633));
            i_2 = (tu_1 > 0.0) ? 2 : 0;
            uint2 loop_bound_5 = uint2(4294967295u);
            bool loop_init_5 = true;
            while(true) {
                if (metal::all(loop_bound_5 == uint2(0u))) { break; }
                loop_bound_5 -= uint2(loop_bound_5.y == 0u, 1u);
                if (!loop_init_5) {
                    int _e736 = i_2;
                    i_2 = as_type<int>(as_type<uint>(_e736) - as_type<uint>(1));
                }
                loop_init_5 = false;
                int _e646 = i_2;
                if (_e646 >= 0) {
                } else {
                    break;
                }
                {
                    zz = 10.0;
                    wt = metal::mix(1.0, 0.28, tu_1);
                    int _e655 = i_2;
                    if (_e655 == 1) {
                        zz = zm;
                        wt = 1.0;
                    }
                    int _e659 = i_2;
                    if (_e659 == 2) {
                        zz = 205.0;
                    }
                    float _e663 = zz;
                    float _e667 = u.eye[2];
                    float t1_ = (_e663 - _e667) / _e633.z;
                    metal::float3 _e673 = u.eye;
                    metal::float3 X_2 = _e673 + (_e633 * t1_);
                    float _e677 = sdb(X_2.xy, u);
                    float sw = -(_e677);
                    if (sw <= 0.0) {
                        continue;
                    }
                    metal::float2 _e681 = lies(X_2, u);
                    float _e682 = zz;
                    metal::float3 _e683 = jel(_e681, _e682, u, smp, F, NZ, rep);
                    float _e685 = wt;
                    float c_4 = (((_e683.y * _e685) * gl_1) * metal::smoothstep(1.0, 16.0, sw)) * metal::smoothstep(1.0, 14.0, e_4 + (20.0 * tu_1));
                    float _e700 = wt;
                    float v_3 = (((_e683.x * _e700) * gl_1) * metal::smoothstep(1.0, 16.0, sw)) * metal::smoothstep(1.0, 14.0, e_4 + (20.0 * tu_1));
                    float _e714 = I;
                    I = metal::max(_e714 * (1.0 - (c_4 * 0.7)), v_3);
                    float _e721 = C;
                    C = metal::mix(_e721, _e683.z, c_4);
                    float _e724 = tm;
                    if (!((t1_ < _e724))) {
                        local_10 = tu_1 <= 0.0;
                    } else {
                        local_10 = true;
                    }
                    bool _e732 = local_10;
                    if (_e732) {
                        float _e733 = veil;
                        veil = metal::max(_e733, v_3);
                    }
                }
            }
        }
        float _e738 = I;
        I = _e738 + (metal::exp(-(metal::max(d_2 - rs, 0.0)) * 0.055) * 0.17);
        if (face) {
            metal::float2 _e749 = nn;
            metal::float2 _e750 = scr(_e749, u);
            float lit_1 = 0.45 + (0.55 * metal::dot(_e750, metal::float2(-0.4678877, -0.88378793)));
            G = ((((metal::exp(-(e_4) * 0.9) * metal::smoothstep(-0.3, 0.5, e_4)) * (0.44 + (0.58 * lit_1))) + (metal::exp(-(metal::pow((e_4 - 7.0) * 0.5, 2.0))) * (0.04 + (0.22 * metal::pow(metal::max(lit_1, 0.0), 2.0))))) + (metal::exp(-(e_4) * 0.09) * (0.035 + (0.07 * metal::max(lit_1, 0.0))))) + ((metal::exp(-(e_4) * 0.12) * metal::exp(-(metal::max(d_2 - (rs * 1.1), 0.0)) * 0.03)) * 0.45);
            float _e819 = G;
            G = _e819 * (1.0 - (0.9 * tu_1));
        } else {
            float _e825 = bk0_;
            if (_e825 > 0.0) {
                float _e828 = bk0_;
                G = metal::exp(-(_e828) * 0.35) * 0.09;
            } else {
                float _e838 = u.fwd[2];
                float fb_1 = 1.0 - metal::smoothstep(-0.35, 0.35, _e838);
                float _e845 = en.z;
                float _e857 = en.z;
                metal::float2 _e868 = sn;
                G = ((metal::exp(-(_e845) * metal::mix(0.12, 0.35, fb_1)) * metal::mix(0.015, 0.09, fb_1)) + (metal::exp(-((250.0 - _e857)) * 0.35) * 0.09)) + (metal::pow(1.0 - metal::abs(metal::dot(dn.xy, _e868)), 4.0) * 0.02);
            }
        }
        uint2 loop_bound_6 = uint2(4294967295u);
        bool loop_init_6 = true;
        while(true) {
            if (metal::all(loop_bound_6 == uint2(0u))) { break; }
            loop_bound_6 -= uint2(loop_bound_6.y == 0u, 1u);
            if (!loop_init_6) {
                int _e925 = i_3;
                i_3 = as_type<int>(as_type<uint>(_e925) + as_type<uint>(1));
            }
            loop_init_6 = false;
            int _e880 = i_3;
            if (_e880 < 4) {
            } else {
                break;
            }
            {
                int _e885 = i_3;
                metal::float4 g_2 = u.GS.inner[_e885];
                if (g_2.z > 0.0) {
                    float f_6 = metal::length(p_10 - g_2.xy);
                    float _e894 = I;
                    I = _e894 + (((metal::exp(-(metal::abs(f_6 - g_2.z)) * 0.9) * 0.95) + (metal::exp(-(metal::abs((f_6 - g_2.z) - 9.0)) * 0.9) * 0.25)) + (metal::exp(-(f_6) * 0.06) * 0.16));
                }
            }
        }
    }
    if (!(face)) {
        float _e928 = G;
        float _e929 = sd;
        G = _e928 + ((metal::exp(-(metal::max(_e929, 0.0)) * 0.4) * 0.12) * (1.0 - (0.9 * tu_1)));
    }
    float _e944 = tm;
    float _e945 = te;
    if (_e944 < _e945) {
        float _e947 = I;
        float _e948 = G;
        I = _e947 + _e948;
        G = 0.0;
    }
    float _e951 = tm;
    if (_e951 < 100000000.0) {
        float cs = metal::sqrt(1.0 - r2_);
        metal::float3 _e959 = u.right;
        metal::float3 _e964 = u.up;
        metal::float3 _e970 = u.fwd;
        metal::float3 n_3 = ((_e959 * q_2.x) + (_e964 * q_2.y)) - (_e970 * cs);
        metal::float3 _e975 = u.fwd;
        metal::float3 rf = metal::refract(_e975, n_3, 0.72);
        metal::float3 ex = n_3 - ((2.0 * metal::dot(rf, n_3)) * rf);
        metal::float3 no = metal::normalize(ex);
        bk = metal::refract(rf, -(no), 1.38);
        metal::float3 _e988 = bk;
        metal::float3 _e989 = bk;
        if (metal::dot(_e988, _e989) < 0.01) {
            bk = metal::reflect(rf, -(no));
        }
        metal::float4 _e997 = u.wb;
        metal::float3 _e1001 = bk;
        metal::float2 _e1003 = tank(_e997.xyz + (ex * R), _e1001, 1.7, tu_1, u, smp, K, NZ, rep);
        metal::float3 nv = metal::float3(q_2, -(cs));
        metal::float3 key = metal::float3(-0.4656858, -0.6705876, -0.5774504);
        float lam = metal::max(metal::dot(nv, key), 0.0);
        float rm = metal::pow(1.0 - cs, 2.6);
        metal::float4 _e1019 = u.wb;
        float _e1021 = vz(_e1019.xyz, u);
        float dz = metal::clamp(_e1021, -150.0, 250.0) / 250.0;
        E = ((((((_e1003.x * 0.55) * (1.0 - rm)) + 0.05) + ((lam * lam) * 0.42)) + (metal::exp(-(r2_) * 5.5) * 0.13)) + (rm * (0.18 + (0.5 * metal::max(metal::dot(metal::normalize(q_2 + metal::float2(0.001)), metal::float2(-0.5, -0.8)), 0.0))))) + (metal::smoothstep(0.985, 0.996, metal::dot(nv, metal::float3(-0.4001601, -0.54021615, -0.7402962))) * 1.1);
        float _e1074 = E;
        float _e1077 = u.fl;
        E = (_e1074 + (_e1077 * 0.1)) * (1.0 - (0.45 * dz));
        float A_1 = metal::smoothstep(1.0, 0.95, metal::sqrt(r2_));
        float _e1090 = I;
        float _e1091 = E;
        float _e1092 = veil;
        I = metal::mix(_e1090, metal::max(_e1091, (_e1092 * metal::max(dz, 0.0)) * 0.9), A_1);
        float _e1100 = C;
        C = metal::mix(_e1100, metal::clamp((0.25 + (rm * 0.5)) + (_e1003.y * 0.2), 0.0, 1.0), A_1);
        float _e1113 = T;
        T = metal::mix(_e1113, 1.0, A_1);
    }
    float _e1116 = I;
    float _e1117 = G;
    float _e1121 = C;
    float _e1125 = T;
    return scene_fsOutput { metal::float4(metal::max(_e1116 + _e1117, 0.0), metal::clamp(_e1121, 0.0, 1.0), metal::clamp(_e1125, 0.0, 1.0), 1.0) };
}

}

// ===== dots =====
namespace n_dots {


struct _mslBufferSizes {
    uint size1;
};

struct type_4 {
    metal::float4 inner[4];
};
struct type_5 {
    metal::float4 inner[8];
};
struct type_6 {
    metal::float4 inner[64];
};
struct U {
    metal::float2 S;
    float t;
    float dt;
    metal::packed_float3 B;
    float fl;
    metal::float2 Q;
    metal::float2 V;
    metal::float4 O0_;
    metal::float4 O1_;
    metal::float4 O2_;
    metal::packed_float3 A;
    float gz;
    metal::packed_float3 C;
    float sd;
    metal::float2 Z;
    float ce;
    float dk;
    float held;
    float calm;
    float nh;
    float pad;
    type_4 G;
    type_4 GV;
    type_4 J;
    type_5 H;
    type_6 D;
    metal::packed_float3 eye;
    float focal;
    metal::packed_float3 right;
    float _a;
    metal::packed_float3 up;
    float _b;
    metal::packed_float3 fwd;
    float _c;
    metal::float4 wb;
    type_4 GS;
    type_4 JW;
    metal::float4 MA;
    metal::float4 MC;
};
struct P {
    metal::packed_float3 p;
    float l;
    metal::packed_float3 v;
    float k;
    metal::float2 r;
    float e;
    float o;
};
typedef P type_8[1];
struct V {
    metal::float4 p;
    metal::float2 q;
    metal::float2 b;
};
constant uint INK = 8000u;

float hs(
    metal::float2 p
) {
    return metal::fract(metal::sin(metal::dot(p, metal::float2(41.3, 289.1))) * 43758.5);
}

float ns(
    metal::float2 p_1
) {
    metal::float2 f = {};
    metal::float2 i_1 = metal::floor(p_1);
    f = metal::fract(p_1);
    metal::float2 _e4 = f;
    metal::float2 _e5 = f;
    metal::float2 _e7 = f;
    f = (_e4 * _e5) * (metal::float2(3.0) - (2.0 * _e7));
    float _e14 = hs(i_1);
    float _e19 = hs(i_1 + metal::float2(1.0, 0.0));
    float _e21 = f.x;
    float _e27 = hs(i_1 + metal::float2(0.0, 1.0));
    float _e32 = hs(i_1 + metal::float2(1.0, 1.0));
    float _e34 = f.x;
    float _e37 = f.y;
    return metal::mix(metal::mix(_e14, _e19, _e21), metal::mix(_e27, _e32, _e34), _e37);
}

int naga_f2i32(float value) {
    return static_cast<int>(metal::clamp(value, -2147483600.0, 2147483500.0));
}

metal::float4 bul(
    float a,
    constant U& u
) {
    float x_4 = metal::clamp(a, 0.0, 1.0) * 63.0;
    int i_2 = naga_f2i32(metal::floor(x_4));
    float f_1 = metal::fract(x_4);
    metal::float4 a0_ = u.D.inner[metal::max(as_type<int>(as_type<uint>(i_2) - as_type<uint>(1)), 0)];
    metal::float4 a1_ = u.D.inner[i_2];
    metal::float4 a2_ = u.D.inner[metal::min(as_type<int>(as_type<uint>(i_2) + as_type<uint>(1)), 63)];
    metal::float4 a3_ = u.D.inner[metal::min(as_type<int>(as_type<uint>(i_2) + as_type<uint>(2)), 63)];
    return a1_ + ((0.5 * f_1) * ((a2_ - a0_) + (f_1 * (((((2.0 * a0_) - (5.0 * a1_)) + (4.0 * a2_)) - a3_) + (f_1 * (((3.0 * (a1_ - a2_)) + a3_) - a0_))))));
}

metal::float4 rest(
    constant U& u
) {
    float _e3 = u.S.x;
    float _e9 = u.S.y;
    return metal::float4(20.0, _e3 - 20.0, 20.0, _e9 - 20.0);
}

metal::float4 wl(
    metal::float2 p_2,
    constant U& u
) {
    float _e3 = u.pad;
    if (_e3 < 0.5) {
        metal::float4 _e6 = rest(u);
        return _e6;
    }
    metal::float2 _e12 = u.S;
    metal::float2 a_1 = (p_2 - metal::float2(20.0)) / (_e12 - metal::float2(40.0));
    metal::float4 _e17 = rest(u);
    metal::float4 _e19 = bul(a_1.y, u);
    metal::float4 _e22 = bul(a_1.x, u);
    return _e17 + (metal::float4(_e19.xy, _e22.zw) * metal::float4(-1.0, 1.0, -1.0, 1.0));
}

float kr(
    constant U& u
) {
    float _e3 = u.wb.w;
    return metal::min(_e3 * 0.76, 60.0);
}

float sdw(
    metal::float2 p_3,
    metal::float4 w,
    constant U& u
) {
    float _e2 = kr(u);
    metal::float2 a_2 = (metal::abs(p_3 - (metal::float2(w.x + w.y, w.z + w.w) * 0.5)) - (metal::float2(w.y - w.x, w.w - w.z) * 0.5)) + metal::float2(_e2);
    return (metal::length(metal::max(a_2, metal::float2(0.0))) + metal::min(metal::max(a_2.x, a_2.y), 0.0)) - _e2;
}

float sdb(
    metal::float2 p_4,
    constant U& u
) {
    metal::float4 _e1 = wl(p_4, u);
    float _e2 = sdw(p_4, _e1, u);
    return _e2;
}

metal::float2 lies(
    metal::float3 x,
    constant U& u
) {
    metal::float2 _e3 = u.S;
    metal::float2 _e9 = u.S;
    return (_e3 * 0.5) + (((x.xy - (_e9 * 0.5)) * 430.0) / metal::float2(metal::max(430.0 + x.z, 100.0)));
}

float vz(
    metal::float3 x_1,
    constant U& u
) {
    metal::float2 _e3 = u.S;
    metal::float3 _e11 = u.fwd;
    return metal::dot(x_1 - metal::float3(_e3 * 0.5, 125.0), _e11) + 125.0;
}

metal::float3 on(
    metal::float3 x_2,
    constant U& u
) {
    metal::float3 _e3 = u.eye;
    metal::float3 a_3 = x_2 - _e3;
    float _e7 = u.focal;
    metal::float3 _e10 = u.fwd;
    float k = _e7 / metal::max(metal::dot(a_3, _e10), 40.0);
    metal::float2 _e17 = u.S;
    metal::float3 _e22 = u.right;
    metal::float3 _e26 = u.up;
    return metal::float3((_e17 * 0.5) + (metal::float2(metal::dot(a_3, _e22), metal::dot(a_3, _e26)) * k), k);
}

metal::float2 nrm(
    metal::float2 p_5,
    constant U& u
) {
    metal::float2 e = metal::float2(1.5, 0.0);
    float _e6 = sdb(p_5 + e.xy, u);
    float _e9 = sdb(p_5 - e.xy, u);
    float _e13 = sdb(p_5 + e.yx, u);
    float _e16 = sdb(p_5 - e.yx, u);
    return metal::normalize(metal::float2(_e6 - _e9, _e13 - _e16) + metal::float2(0.00001));
}

metal::float3 cell(
    metal::float3 x_3,
    constant U& u
) {
    metal::float2 _e7 = u.S;
    return metal::float3((x_3.xy - metal::float2(20.0)) / (_e7 - metal::float2(40.0)), x_3.z / 250.0);
}

metal::float2 hug(
    metal::float2 v,
    metal::float2 p_6,
    float dt,
    constant U& u
) {
    metal::float4 _e3 = rest(u);
    float _e4 = sdw(p_6, _e3, u);
    if (_e4 > 0.0) {
        return metal::float2(0.0);
    }
    if (_e4 < -12.0) {
        return v;
    }
    metal::float2 e_1 = metal::float2(1.5, 0.0);
    metal::float4 _e16 = rest(u);
    float _e17 = sdw(p_6 + e_1.xy, _e16, u);
    metal::float4 _e20 = rest(u);
    float _e21 = sdw(p_6 - e_1.xy, _e20, u);
    metal::float4 _e25 = rest(u);
    float _e26 = sdw(p_6 + e_1.yx, _e25, u);
    metal::float4 _e29 = rest(u);
    float _e30 = sdw(p_6 - e_1.yx, _e29, u);
    metal::float2 n_1 = metal::normalize(metal::float2(_e17 - _e21, _e26 - _e30) + metal::float2(0.00001));
    float k_1 = metal::smoothstep(0.0, 10.0, -(_e4));
    float un = metal::dot(v, n_1);
    return ((v - (un * n_1)) / metal::float2(1.0 + ((dt * 7.0) * (1.0 - k_1)))) + ((n_1 * un) * ((un > 0.0) ? k_1 : 1.0));
}

struct dots_vsInput {
};
struct dots_vsOutput {
    metal::float4 p [[position]];
    metal::float2 q [[user(loc0), center_perspective]];
    metal::float2 b [[user(loc1), flat]];
};
vertex dots_vsOutput dots_vs(
  uint n [[vertex_id]]
, uint i [[instance_id]]
, constant U& u [[buffer(0)]]
, device type_8 const& P0_ [[buffer(1)]]
) {
    bool local = {};
    bool local_1 = {};
    V o = {};
    bool local_2 = {};
    float br = 0.0;
    float z = 1.05;
    float gt = 0.0;
    bool local_3 = {};
    bool local_4 = {};
    P p_7 = P0_[i];
    if (i < 20000u) {
        local = i >= (20000u - INK);
    } else {
        local = false;
    }
    bool ink = local;
    if (i < 20000u) {
        local_1 = !(ink);
    } else {
        local_1 = false;
    }
    bool mo = local_1;
    float sp = metal::length(p_7.v);
    metal::float4 _e26 = u.wb;
    float _e33 = u.wb.w;
    float nr = metal::exp(-(metal::max(metal::length(p_7.p - _e26.xyz) - _e33, 0.0)) * 0.012);
    if (!(mo)) {
        local_2 = p_7.l <= 0.0;
    } else {
        local_2 = false;
    }
    bool _e48 = local_2;
    if (_e48) {
        o.p = metal::float4(2.0, 2.0, 0.0, 1.0);
        V _e55 = o;
        const auto _tmp = _e55;
        return dots_vsOutput { _tmp.p, _tmp.q, _tmp.b };
    }
    metal::float3 _e57 = on(p_7.p, u);
    float s = _e57.z;
    metal::float2 w_1 = _e57.xy;
    float _e63 = u.fwd[2];
    float tu = metal::smoothstep(0.0, 0.3, 1.0 - _e63);
    if (mo) {
        float fade = metal::smoothstep(0.0, 1.0, p_7.l) * metal::smoothstep(0.0, 1.0, p_7.r.x - p_7.l);
        float _e89 = u.t;
        float tw = 0.5 + (0.5 * metal::sin((_e89 * (1.0 + (p_7.r.y * 3.0))) + (p_7.r.y * 60.0)));
        br = (((0.05 + ((nr * 0.42) * tw)) + metal::min(sp * 0.0011, 0.3)) * metal::mix(0.35, 1.0, p_7.k)) * fade;
        if (p_7.r.y > 0.988) {
            float _e127 = br;
            br = (_e127 * 1.6) + ((0.22 * tw) * fade);
            gt = 1.0;
            z = 4.5 * metal::clamp(s * 1.25, 0.75, 1.4);
            float _e142 = br;
            br = _e142 * metal::mix(1.0, 0.45, tu);
        }
    } else {
        if (ink) {
            if (p_7.l > 0.0) {
                br = (metal::mix(0.3, 0.12, p_7.o) * metal::mix(1.0, 0.8, tu)) * metal::smoothstep(0.0, 1.0, p_7.l / metal::max(p_7.r.x * 0.8, 0.01));
                z = 1.1;
                if (p_7.r.y > 0.993) {
                    gt = 1.0;
                    z = 4.5;
                    float _e177 = br;
                    br = _e177 * 1.6;
                }
            }
        } else {
            br = metal::min(0.6, metal::max(p_7.l, 0.0) * 1.3) * metal::mix(1.0, 0.6, tu);
            if (p_7.r.y > 0.93) {
                gt = 1.0;
                z = ((4.5 * metal::smoothstep(0.0, 0.3, p_7.l)) * metal::clamp(s * 1.25, 0.75, 1.4)) + 1.0;
            }
        }
    }
    float _e210 = br;
    float _e215 = vz(p_7.p, u);
    br = _e210 * ((p_7.e * 1.2) * metal::exp(-(metal::max(_e215, -60.0)) * 0.0026));
    metal::float4 _e226 = u.wb;
    metal::float3 _e228 = on(_e226.xyz, u);
    float _e235 = u.wb.w;
    float over = 1.0 - metal::smoothstep(0.97, 1.05, metal::length(w_1 - _e228.xy) / (_e235 * _e228.z));
    if (!((s < _e228.z))) {
        if (mo) {
            local_4 = p_7.r.y < 0.93;
        } else {
            local_4 = false;
        }
        bool _e256 = local_4;
        local_3 = _e256;
    } else {
        local_3 = true;
    }
    bool _e258 = local_3;
    if (_e258) {
        float _e259 = br;
        br = _e259 * (1.0 - over);
    }
    metal::float2 c = metal::float2(static_cast<float>(n & 1u), static_cast<float>(n >> 1u));
    float _e273 = z;
    metal::float2 _e278 = u.S;
    metal::float2 q = (w_1 + ((c - metal::float2(0.5)) * _e273)) / _e278;
    o.p = metal::float4((q.x * 2.0) - 1.0, 1.0 - (q.y * 2.0), 0.0, 1.0);
    float _e294 = br;
    if (_e294 < 0.012) {
        o.p = metal::float4(2.0, 2.0, 0.0, 1.0);
    }
    o.q = c - metal::float2(0.5);
    float _e308 = br;
    float _e309 = gt;
    o.b = metal::float2(_e308, _e309);
    V _e311 = o;
    const auto _tmp_1 = _e311;
    return dots_vsOutput { _tmp_1.p, _tmp_1.q, _tmp_1.b };
}


struct dots_fsInput {
    metal::float2 q [[user(loc0), center_perspective]];
    metal::float2 b [[user(loc1), flat]];
};
struct dots_fsOutput {
    metal::float4 member_1 [[color(0)]];
};
fragment dots_fsOutput dots_fs(
  dots_fsInput varyings_1 [[stage_in]]
, metal::float4 p_8 [[position]]
) {
    const V o_1 = { p_8, varyings_1.q, varyings_1.b };
    bool local_5 = {};
    metal::float2 c_1 = metal::abs(o_1.q);
    if (o_1.b.y > 0.5) {
        local_5 = metal::min(c_1.x, c_1.y) > 0.13;
    } else {
        local_5 = false;
    }
    bool _e15 = local_5;
    if (_e15) {
        metal::discard_fragment();
    }
    return dots_fsOutput { metal::float4(o_1.b.x, 0.0, 0.0, 0.0) };
}

}

// ===== grade =====
namespace n_grade {


struct type_4 {
    metal::float4 inner[4];
};
struct type_5 {
    metal::float4 inner[8];
};
struct type_6 {
    metal::float4 inner[64];
};
struct U {
    metal::float2 S;
    float t;
    float dt;
    metal::packed_float3 B;
    float fl;
    metal::float2 Q;
    metal::float2 V;
    metal::float4 O0_;
    metal::float4 O1_;
    metal::float4 O2_;
    metal::packed_float3 A;
    float gz;
    metal::packed_float3 C;
    float sd;
    metal::float2 Z;
    float ce;
    float dk;
    float held;
    float calm;
    float nh;
    float pad;
    type_4 G;
    type_4 GV;
    type_4 J;
    type_5 H;
    type_6 D;
    metal::packed_float3 eye;
    float focal;
    metal::packed_float3 right;
    float _a;
    metal::packed_float3 up;
    float _b;
    metal::packed_float3 fwd;
    float _c;
    metal::float4 wb;
    type_4 GS;
    type_4 JW;
    metal::float4 MA;
    metal::float4 MC;
};
struct V {
    metal::float4 p;
    metal::float2 v;
    char _pad2[8];
};
constant uint INK = 8000u;

float hs(
    metal::float2 p
) {
    return metal::fract(metal::sin(metal::dot(p, metal::float2(41.3, 289.1))) * 43758.5);
}

float ns(
    metal::float2 p_1
) {
    metal::float2 f = {};
    metal::float2 i_2 = metal::floor(p_1);
    f = metal::fract(p_1);
    metal::float2 _e4 = f;
    metal::float2 _e5 = f;
    metal::float2 _e7 = f;
    f = (_e4 * _e5) * (metal::float2(3.0) - (2.0 * _e7));
    float _e14 = hs(i_2);
    float _e19 = hs(i_2 + metal::float2(1.0, 0.0));
    float _e21 = f.x;
    float _e27 = hs(i_2 + metal::float2(0.0, 1.0));
    float _e32 = hs(i_2 + metal::float2(1.0, 1.0));
    float _e34 = f.x;
    float _e37 = f.y;
    return metal::mix(metal::mix(_e14, _e19, _e21), metal::mix(_e27, _e32, _e34), _e37);
}

int naga_f2i32(float value) {
    return static_cast<int>(metal::clamp(value, -2147483600.0, 2147483500.0));
}

metal::float4 bul(
    float a,
    constant U& u
) {
    float x_4 = metal::clamp(a, 0.0, 1.0) * 63.0;
    int i_3 = naga_f2i32(metal::floor(x_4));
    float f_1 = metal::fract(x_4);
    metal::float4 a0_ = u.D.inner[metal::max(as_type<int>(as_type<uint>(i_3) - as_type<uint>(1)), 0)];
    metal::float4 a1_ = u.D.inner[i_3];
    metal::float4 a2_ = u.D.inner[metal::min(as_type<int>(as_type<uint>(i_3) + as_type<uint>(1)), 63)];
    metal::float4 a3_ = u.D.inner[metal::min(as_type<int>(as_type<uint>(i_3) + as_type<uint>(2)), 63)];
    return a1_ + ((0.5 * f_1) * ((a2_ - a0_) + (f_1 * (((((2.0 * a0_) - (5.0 * a1_)) + (4.0 * a2_)) - a3_) + (f_1 * (((3.0 * (a1_ - a2_)) + a3_) - a0_))))));
}

metal::float4 rest(
    constant U& u
) {
    float _e3 = u.S.x;
    float _e9 = u.S.y;
    return metal::float4(20.0, _e3 - 20.0, 20.0, _e9 - 20.0);
}

metal::float4 wl(
    metal::float2 p_2,
    constant U& u
) {
    float _e3 = u.pad;
    if (_e3 < 0.5) {
        metal::float4 _e6 = rest(u);
        return _e6;
    }
    metal::float2 _e12 = u.S;
    metal::float2 a_2 = (p_2 - metal::float2(20.0)) / (_e12 - metal::float2(40.0));
    metal::float4 _e17 = rest(u);
    metal::float4 _e19 = bul(a_2.y, u);
    metal::float4 _e22 = bul(a_2.x, u);
    return _e17 + (metal::float4(_e19.xy, _e22.zw) * metal::float4(-1.0, 1.0, -1.0, 1.0));
}

float kr(
    constant U& u
) {
    float _e3 = u.wb.w;
    return metal::min(_e3 * 0.76, 60.0);
}

float sdw(
    metal::float2 p_3,
    metal::float4 w,
    constant U& u
) {
    float _e2 = kr(u);
    metal::float2 a_3 = (metal::abs(p_3 - (metal::float2(w.x + w.y, w.z + w.w) * 0.5)) - (metal::float2(w.y - w.x, w.w - w.z) * 0.5)) + metal::float2(_e2);
    return (metal::length(metal::max(a_3, metal::float2(0.0))) + metal::min(metal::max(a_3.x, a_3.y), 0.0)) - _e2;
}

float sdb(
    metal::float2 p_4,
    constant U& u
) {
    metal::float4 _e1 = wl(p_4, u);
    float _e2 = sdw(p_4, _e1, u);
    return _e2;
}

metal::float2 lies(
    metal::float3 x,
    constant U& u
) {
    metal::float2 _e3 = u.S;
    metal::float2 _e9 = u.S;
    return (_e3 * 0.5) + (((x.xy - (_e9 * 0.5)) * 430.0) / metal::float2(metal::max(430.0 + x.z, 100.0)));
}

float vz(
    metal::float3 x_1,
    constant U& u
) {
    metal::float2 _e3 = u.S;
    metal::float3 _e11 = u.fwd;
    return metal::dot(x_1 - metal::float3(_e3 * 0.5, 125.0), _e11) + 125.0;
}

metal::float3 on(
    metal::float3 x_2,
    constant U& u
) {
    metal::float3 _e3 = u.eye;
    metal::float3 a_4 = x_2 - _e3;
    float _e7 = u.focal;
    metal::float3 _e10 = u.fwd;
    float k = _e7 / metal::max(metal::dot(a_4, _e10), 40.0);
    metal::float2 _e17 = u.S;
    metal::float3 _e22 = u.right;
    metal::float3 _e26 = u.up;
    return metal::float3((_e17 * 0.5) + (metal::float2(metal::dot(a_4, _e22), metal::dot(a_4, _e26)) * k), k);
}

metal::float2 nrm(
    metal::float2 p_5,
    constant U& u
) {
    metal::float2 e = metal::float2(1.5, 0.0);
    float _e6 = sdb(p_5 + e.xy, u);
    float _e9 = sdb(p_5 - e.xy, u);
    float _e13 = sdb(p_5 + e.yx, u);
    float _e16 = sdb(p_5 - e.yx, u);
    return metal::normalize(metal::float2(_e6 - _e9, _e13 - _e16) + metal::float2(0.00001));
}

metal::float3 cell(
    metal::float3 x_3,
    constant U& u
) {
    metal::float2 _e7 = u.S;
    return metal::float3((x_3.xy - metal::float2(20.0)) / (_e7 - metal::float2(40.0)), x_3.z / 250.0);
}

metal::float2 hug(
    metal::float2 v,
    metal::float2 p_6,
    float dt,
    constant U& u
) {
    metal::float4 _e3 = rest(u);
    float _e4 = sdw(p_6, _e3, u);
    if (_e4 > 0.0) {
        return metal::float2(0.0);
    }
    if (_e4 < -12.0) {
        return v;
    }
    metal::float2 e_1 = metal::float2(1.5, 0.0);
    metal::float4 _e16 = rest(u);
    float _e17 = sdw(p_6 + e_1.xy, _e16, u);
    metal::float4 _e20 = rest(u);
    float _e21 = sdw(p_6 - e_1.xy, _e20, u);
    metal::float4 _e25 = rest(u);
    float _e26 = sdw(p_6 + e_1.yx, _e25, u);
    metal::float4 _e29 = rest(u);
    float _e30 = sdw(p_6 - e_1.yx, _e29, u);
    metal::float2 n = metal::normalize(metal::float2(_e17 - _e21, _e26 - _e30) + metal::float2(0.00001));
    float k_1 = metal::smoothstep(0.0, 10.0, -(_e4));
    float un = metal::dot(v, n);
    return ((v - (un * n)) / metal::float2(1.0 + ((dt * 7.0) * (1.0 - k_1)))) + ((n * un) * ((un > 0.0) ? k_1 : 1.0));
}

float b2_(
    metal::float2 p_7
) {
    metal::float2 a_5 = metal::floor(p_7);
    return metal::fract((a_5.x * 0.5) + ((a_5.y * a_5.y) * 0.75));
}

float b8_(
    metal::float2 a_1
) {
    float _e3 = b2_(0.25 * a_1);
    float _e8 = b2_(0.5 * a_1);
    float _e12 = b2_(a_1);
    return (((_e3 * 0.25) + _e8) * 0.25) + _e12;
}

struct grade_vsInput {
};
struct grade_vsOutput {
    metal::float4 p [[position]];
    metal::float2 v [[user(loc0), center_perspective]];
};
vertex grade_vsOutput grade_vs(
  uint i [[vertex_id]]
) {
    metal::float2 q = metal::float2(static_cast<float>((i << 1u) & 2u), static_cast<float>(i & 2u));
    const auto _tmp = V {metal::float4((q.x * 2.0) - 1.0, 1.0 - (q.y * 2.0), 0.0, 1.0), q};
    return grade_vsOutput { _tmp.p, _tmp.v };
}


struct grade_fsInput {
    metal::float2 v_1 [[user(loc0), center_perspective]];
};
struct grade_fsOutput {
    metal::float4 member_1 [[color(0)]];
};
fragment grade_fsOutput grade_fs(
  grade_fsInput varyings_1 [[stage_in]]
, metal::float4 p_8 [[position]]
, constant U& u [[buffer(0)]]
, metal::sampler smp [[sampler(1)]]
, metal::texture2d<float, metal::access::sample> X [[texture(2)]]
, metal::texture2d<float, metal::access::sample> Pv [[texture(3)]]
) {
    const V o = { p_8, varyings_1.v_1 };
    float i_1 = {};
    metal::float3 c = {};
    metal::float4 s = X.sample(smp, o.v, metal::level(0.0));
    float I = metal::pow(s.x, 1.12);
    metal::float2 _e14 = u.Z;
    float _e16 = b8_(o.v * _e14);
    i_1 = metal::max(0.0, metal::floor((I * 6.0) + (_e16 * 0.99)) / 6.0);
    float _e25 = i_1;
    i_1 = metal::mix(_e25, I, 0.22);
    metal::float3 _e30 = u.A;
    metal::float3 _e33 = u.C;
    metal::float4 _e40 = u.MA;
    metal::float4 _e44 = u.MC;
    metal::float3 h = metal::mix(metal::mix(_e30, _e33, s.y * 0.8), metal::mix(_e40.xyz, _e44.xyz, s.y * 0.8), s.z);
    float _e54 = i_1;
    c = metal::mix(h, metal::float3(1.0), metal::clamp((_e54 - 0.62) / 0.5, 0.0, 1.0));
    float _e64 = i_1;
    if (_e64 < 0.62) {
        float _e67 = i_1;
        c = h * (_e67 / 0.62);
    }
    metal::float4 _e75 = Pv.sample(smp, o.v, metal::level(0.0));
    metal::float3 old = _e75.xyz;
    metal::float3 _e77 = c;
    float _e80 = u.dk;
    metal::float3 _e86 = u.A;
    metal::float4 _e89 = u.MA;
    return grade_fsOutput { metal::float4(metal::max(_e77, ((old * _e80) * metal::mix(metal::float3(1.0), metal::mix(_e86, _e89.xyz, s.z) * 1.1, 0.42)) - metal::float3(0.008)), 1.0) };
}

}

// ===== tube =====
namespace n_tube {


struct type_4 {
    metal::float4 inner[4];
};
struct type_5 {
    metal::float4 inner[8];
};
struct type_6 {
    metal::float4 inner[64];
};
struct U {
    metal::float2 S;
    float t;
    float dt;
    metal::packed_float3 B;
    float fl;
    metal::float2 Q;
    metal::float2 V;
    metal::float4 O0_;
    metal::float4 O1_;
    metal::float4 O2_;
    metal::packed_float3 A;
    float gz;
    metal::packed_float3 C;
    float sd;
    metal::float2 Z;
    float ce;
    float dk;
    float held;
    float calm;
    float nh;
    float pad;
    type_4 G;
    type_4 GV;
    type_4 J;
    type_5 H;
    type_6 D;
    metal::packed_float3 eye;
    float focal;
    metal::packed_float3 right;
    float _a;
    metal::packed_float3 up;
    float _b;
    metal::packed_float3 fwd;
    float _c;
    metal::float4 wb;
    type_4 GS;
    type_4 JW;
    metal::float4 MA;
    metal::float4 MC;
};
struct V {
    metal::float4 p;
    metal::float2 v;
    char _pad2[8];
};
constant uint INK = 8000u;

float hs(
    metal::float2 p_1
) {
    return metal::fract(metal::sin(metal::dot(p_1, metal::float2(41.3, 289.1))) * 43758.5);
}

float ns(
    metal::float2 p_2
) {
    metal::float2 f = {};
    metal::float2 i_1 = metal::floor(p_2);
    f = metal::fract(p_2);
    metal::float2 _e4 = f;
    metal::float2 _e5 = f;
    metal::float2 _e7 = f;
    f = (_e4 * _e5) * (metal::float2(3.0) - (2.0 * _e7));
    float _e14 = hs(i_1);
    float _e19 = hs(i_1 + metal::float2(1.0, 0.0));
    float _e21 = f.x;
    float _e27 = hs(i_1 + metal::float2(0.0, 1.0));
    float _e32 = hs(i_1 + metal::float2(1.0, 1.0));
    float _e34 = f.x;
    float _e37 = f.y;
    return metal::mix(metal::mix(_e14, _e19, _e21), metal::mix(_e27, _e32, _e34), _e37);
}

int naga_f2i32(float value) {
    return static_cast<int>(metal::clamp(value, -2147483600.0, 2147483500.0));
}

metal::float4 bul(
    float a,
    constant U& u
) {
    float x_4 = metal::clamp(a, 0.0, 1.0) * 63.0;
    int i_2 = naga_f2i32(metal::floor(x_4));
    float f_1 = metal::fract(x_4);
    metal::float4 a0_ = u.D.inner[metal::max(as_type<int>(as_type<uint>(i_2) - as_type<uint>(1)), 0)];
    metal::float4 a1_ = u.D.inner[i_2];
    metal::float4 a2_ = u.D.inner[metal::min(as_type<int>(as_type<uint>(i_2) + as_type<uint>(1)), 63)];
    metal::float4 a3_ = u.D.inner[metal::min(as_type<int>(as_type<uint>(i_2) + as_type<uint>(2)), 63)];
    return a1_ + ((0.5 * f_1) * ((a2_ - a0_) + (f_1 * (((((2.0 * a0_) - (5.0 * a1_)) + (4.0 * a2_)) - a3_) + (f_1 * (((3.0 * (a1_ - a2_)) + a3_) - a0_))))));
}

metal::float4 rest(
    constant U& u
) {
    float _e3 = u.S.x;
    float _e9 = u.S.y;
    return metal::float4(20.0, _e3 - 20.0, 20.0, _e9 - 20.0);
}

metal::float4 wl(
    metal::float2 p_3,
    constant U& u
) {
    float _e3 = u.pad;
    if (_e3 < 0.5) {
        metal::float4 _e6 = rest(u);
        return _e6;
    }
    metal::float2 _e12 = u.S;
    metal::float2 a_1 = (p_3 - metal::float2(20.0)) / (_e12 - metal::float2(40.0));
    metal::float4 _e17 = rest(u);
    metal::float4 _e19 = bul(a_1.y, u);
    metal::float4 _e22 = bul(a_1.x, u);
    return _e17 + (metal::float4(_e19.xy, _e22.zw) * metal::float4(-1.0, 1.0, -1.0, 1.0));
}

float kr(
    constant U& u
) {
    float _e3 = u.wb.w;
    return metal::min(_e3 * 0.76, 60.0);
}

float sdw(
    metal::float2 p_4,
    metal::float4 w,
    constant U& u
) {
    float _e2 = kr(u);
    metal::float2 a_2 = (metal::abs(p_4 - (metal::float2(w.x + w.y, w.z + w.w) * 0.5)) - (metal::float2(w.y - w.x, w.w - w.z) * 0.5)) + metal::float2(_e2);
    return (metal::length(metal::max(a_2, metal::float2(0.0))) + metal::min(metal::max(a_2.x, a_2.y), 0.0)) - _e2;
}

float sdb(
    metal::float2 p_5,
    constant U& u
) {
    metal::float4 _e1 = wl(p_5, u);
    float _e2 = sdw(p_5, _e1, u);
    return _e2;
}

metal::float2 lies(
    metal::float3 x,
    constant U& u
) {
    metal::float2 _e3 = u.S;
    metal::float2 _e9 = u.S;
    return (_e3 * 0.5) + (((x.xy - (_e9 * 0.5)) * 430.0) / metal::float2(metal::max(430.0 + x.z, 100.0)));
}

float vz(
    metal::float3 x_1,
    constant U& u
) {
    metal::float2 _e3 = u.S;
    metal::float3 _e11 = u.fwd;
    return metal::dot(x_1 - metal::float3(_e3 * 0.5, 125.0), _e11) + 125.0;
}

metal::float3 on(
    metal::float3 x_2,
    constant U& u
) {
    metal::float3 _e3 = u.eye;
    metal::float3 a_3 = x_2 - _e3;
    float _e7 = u.focal;
    metal::float3 _e10 = u.fwd;
    float k = _e7 / metal::max(metal::dot(a_3, _e10), 40.0);
    metal::float2 _e17 = u.S;
    metal::float3 _e22 = u.right;
    metal::float3 _e26 = u.up;
    return metal::float3((_e17 * 0.5) + (metal::float2(metal::dot(a_3, _e22), metal::dot(a_3, _e26)) * k), k);
}

metal::float2 nrm(
    metal::float2 p_6,
    constant U& u
) {
    metal::float2 e = metal::float2(1.5, 0.0);
    float _e6 = sdb(p_6 + e.xy, u);
    float _e9 = sdb(p_6 - e.xy, u);
    float _e13 = sdb(p_6 + e.yx, u);
    float _e16 = sdb(p_6 - e.yx, u);
    return metal::normalize(metal::float2(_e6 - _e9, _e13 - _e16) + metal::float2(0.00001));
}

metal::float3 cell(
    metal::float3 x_3,
    constant U& u
) {
    metal::float2 _e7 = u.S;
    return metal::float3((x_3.xy - metal::float2(20.0)) / (_e7 - metal::float2(40.0)), x_3.z / 250.0);
}

metal::float2 hug(
    metal::float2 v,
    metal::float2 p_7,
    float dt,
    constant U& u
) {
    metal::float4 _e3 = rest(u);
    float _e4 = sdw(p_7, _e3, u);
    if (_e4 > 0.0) {
        return metal::float2(0.0);
    }
    if (_e4 < -12.0) {
        return v;
    }
    metal::float2 e_1 = metal::float2(1.5, 0.0);
    metal::float4 _e16 = rest(u);
    float _e17 = sdw(p_7 + e_1.xy, _e16, u);
    metal::float4 _e20 = rest(u);
    float _e21 = sdw(p_7 - e_1.xy, _e20, u);
    metal::float4 _e25 = rest(u);
    float _e26 = sdw(p_7 + e_1.yx, _e25, u);
    metal::float4 _e29 = rest(u);
    float _e30 = sdw(p_7 - e_1.yx, _e29, u);
    metal::float2 n_1 = metal::normalize(metal::float2(_e17 - _e21, _e26 - _e30) + metal::float2(0.00001));
    float k_1 = metal::smoothstep(0.0, 10.0, -(_e4));
    float un = metal::dot(v, n_1);
    return ((v - (un * n_1)) / metal::float2(1.0 + ((dt * 7.0) * (1.0 - k_1)))) + ((n_1 * un) * ((un > 0.0) ? k_1 : 1.0));
}

float h1_(
    float n,
    constant U& u
) {
    float _e5 = u.sd;
    return metal::fract(metal::sin((n * 91.7) + _e5) * 4371.3);
}

struct tube_vsInput {
};
struct tube_vsOutput {
    metal::float4 p [[position]];
    metal::float2 v [[user(loc0), center_perspective]];
};
vertex tube_vsOutput tube_vs(
  uint i [[vertex_id]]
) {
    metal::float2 q_1 = metal::float2(static_cast<float>((i << 1u) & 2u), static_cast<float>(i & 2u));
    const auto _tmp = V {metal::float4((q_1.x * 2.0) - 1.0, 1.0 - (q_1.y * 2.0), 0.0, 1.0), q_1};
    return tube_vsOutput { _tmp.p, _tmp.v };
}


struct tube_fsInput {
    metal::float2 v_1 [[user(loc0), center_perspective]];
};
struct tube_fsOutput {
    metal::float4 member_1 [[color(0)]];
};
fragment tube_fsOutput tube_fs(
  tube_fsInput varyings_1 [[stage_in]]
, metal::float4 p_8 [[position]]
, constant U& u [[buffer(0)]]
, metal::sampler smp [[sampler(1)]]
, metal::texture2d<float, metal::access::sample> X [[texture(2)]]
, metal::texture2d<float, metal::access::sample> Y [[texture(3)]]
, metal::texture2d<float, metal::access::sample> K [[texture(4)]]
, metal::texture2d<float, metal::access::sample> N [[texture(5)]]
, metal::sampler near [[sampler(6)]]
) {
    const V o = { p_8, varyings_1.v_1 };
    metal::float2 q = {};
    metal::float3 p = {};
    bool local = {};
    metal::float3 c = {};
    metal::float2 v_1 = o.v;
    q = v_1;
    float _e5 = u.t;
    float _e8 = u.calm;
    float t = _e5 * (1.0 - _e8);
    float gz = u.gz;
    float _e16 = q.y;
    float bn = metal::floor(_e16 * 38.0);
    float _e28 = h1_(bn + metal::floor(t * 22.0), u);
    float on_1 = metal::step(1.0 - (gz * 0.5), _e28);
    float _e31 = q.x;
    float _e34 = h1_(bn + 7.0, u);
    q.x = _e31 + (((on_1 * (_e34 - 0.5)) * 0.3) * gz);
    float _e43 = q.y;
    float _e49 = q.x;
    float _e60 = h1_((metal::floor(_e49 * 9.0) + (bn * 13.0)) + metal::floor(t * 18.0), u);
    float _e64 = h1_(bn + 3.0, u);
    q.y = _e43 + (((metal::step(1.0 - (gz * 0.16), _e60) * (_e64 - 0.5)) * 0.1) * gz);
    metal::float2 _e72 = q;
    metal::float2 _e75 = u.Z;
    metal::float2 _e83 = u.Z;
    metal::float2 cl = (metal::floor(_e72 * _e75) + metal::float2(0.5)) / _e83;
    float _e92 = u.Z.x;
    metal::float2 sh = metal::float2(((0.4 + (gz * 6.0)) / _e92) * (1.0 + on_1), 0.0);
    metal::float4 _e102 = X.sample(near, cl, metal::level(0.0));
    metal::float3 m = _e102.xyz;
    metal::float4 _e108 = X.sample(near, cl + sh, metal::level(0.0));
    metal::float4 _e115 = X.sample(near, cl - sh, metal::level(0.0));
    p = metal::float3(_e108.x, m.y, _e115.z);
    metal::float3 _e119 = p;
    p = metal::max(_e119, m * 0.9);
    metal::float2 _e125 = q;
    metal::float4 k_2 = N.sample(near, _e125, metal::level(0.0));
    metal::float3 _e128 = p;
    metal::float3 _e131 = u.A;
    p = metal::mix(_e128, metal::mix(_e131, metal::float3(1.0), 0.62), k_2.x);
    metal::float3 _e138 = p;
    p = metal::mix(_e138, metal::float3(1.0, 0.36, 0.1), k_2.y);
    metal::float2 fc = metal::floor(o.p.xy);
    float _e150 = u.ce;
    if (_e150 > 1.5) {
        float tr = metal::fmod(fc.x, 3.0);
        if (tr > 0.5) {
            local = tr < 1.5;
        } else {
            local = false;
        }
        bool _e168 = local;
        metal::float3 ph = metal::float3((tr < 0.5) ? 1.0 : 0.62, _e168 ? 1.0 : 0.62, (tr > 1.5) ? 1.0 : 0.62);
        metal::float3 _e178 = p;
        float _e188 = u.ce;
        p = _e178 * ((1.18 * metal::mix(metal::float3(1.0), ph, 0.62)) * ((metal::fmod(fc.y, _e188) < 1.0) ? 0.7 : 1.08));
    } else {
        metal::float3 _e197 = p;
        p = _e197 * ((metal::fmod(fc.y, 2.0) < 1.0) ? 0.84 : 1.06);
    }
    float roll = metal::exp(-(metal::pow((metal::fract(o.v.y - (t * 0.07)) - 0.5) * 9.0, 2.0)));
    metal::float3 _e220 = p;
    metal::float2 _e228 = q;
    metal::float4 _e230 = Y.sample(smp, _e228, metal::level(0.0));
    metal::float2 _e237 = q;
    metal::float4 _e239 = K.sample(smp, _e237, metal::level(0.0));
    c = ((_e220 * (1.0 + (roll * 0.05))) + (_e230.xyz * 0.3)) + (_e239.xyz * 0.44);
    metal::float2 z = v_1 - metal::float2(0.5);
    metal::float3 _e248 = c;
    c = _e248 * (1.0 - (metal::dot(z, z) * 0.5));
    metal::float3 _e255 = c;
    float _e266 = h1_(metal::fmod(metal::dot(fc, metal::float2(1.0, 157.0)), 911.0) + metal::floor(t * 30.0), u);
    c = _e255 + metal::float3((_e266 - 0.5) * 0.016);
    metal::float3 _e273 = c;
    return tube_fsOutput { metal::float4(_e273, 1.0) };
}

}

// ===== blurx =====
namespace n_blurx {


struct type_4 {
    metal::float4 inner[4];
};
struct type_5 {
    metal::float4 inner[8];
};
struct type_6 {
    metal::float4 inner[64];
};
struct U {
    metal::float2 S;
    float t;
    float dt;
    metal::packed_float3 B;
    float fl;
    metal::float2 Q;
    metal::float2 V;
    metal::float4 O0_;
    metal::float4 O1_;
    metal::float4 O2_;
    metal::packed_float3 A;
    float gz;
    metal::packed_float3 C;
    float sd;
    metal::float2 Z;
    float ce;
    float dk;
    float held;
    float calm;
    float nh;
    float pad;
    type_4 G;
    type_4 GV;
    type_4 J;
    type_5 H;
    type_6 D;
    metal::packed_float3 eye;
    float focal;
    metal::packed_float3 right;
    float _a;
    metal::packed_float3 up;
    float _b;
    metal::packed_float3 fwd;
    float _c;
    metal::float4 wb;
    type_4 GS;
    type_4 JW;
    metal::float4 MA;
    metal::float4 MC;
};
struct V {
    metal::float4 p;
    metal::float2 v;
    char _pad2[8];
};
constant uint INK = 8000u;

float hs(
    metal::float2 p
) {
    return metal::fract(metal::sin(metal::dot(p, metal::float2(41.3, 289.1))) * 43758.5);
}

float ns(
    metal::float2 p_1
) {
    metal::float2 f = {};
    metal::float2 i_2 = metal::floor(p_1);
    f = metal::fract(p_1);
    metal::float2 _e4 = f;
    metal::float2 _e5 = f;
    metal::float2 _e7 = f;
    f = (_e4 * _e5) * (metal::float2(3.0) - (2.0 * _e7));
    float _e14 = hs(i_2);
    float _e19 = hs(i_2 + metal::float2(1.0, 0.0));
    float _e21 = f.x;
    float _e27 = hs(i_2 + metal::float2(0.0, 1.0));
    float _e32 = hs(i_2 + metal::float2(1.0, 1.0));
    float _e34 = f.x;
    float _e37 = f.y;
    return metal::mix(metal::mix(_e14, _e19, _e21), metal::mix(_e27, _e32, _e34), _e37);
}

int naga_f2i32(float value) {
    return static_cast<int>(metal::clamp(value, -2147483600.0, 2147483500.0));
}

metal::float4 bul(
    float a,
    constant U& u
) {
    float x_4 = metal::clamp(a, 0.0, 1.0) * 63.0;
    int i_3 = naga_f2i32(metal::floor(x_4));
    float f_1 = metal::fract(x_4);
    metal::float4 a0_ = u.D.inner[metal::max(as_type<int>(as_type<uint>(i_3) - as_type<uint>(1)), 0)];
    metal::float4 a1_ = u.D.inner[i_3];
    metal::float4 a2_ = u.D.inner[metal::min(as_type<int>(as_type<uint>(i_3) + as_type<uint>(1)), 63)];
    metal::float4 a3_ = u.D.inner[metal::min(as_type<int>(as_type<uint>(i_3) + as_type<uint>(2)), 63)];
    return a1_ + ((0.5 * f_1) * ((a2_ - a0_) + (f_1 * (((((2.0 * a0_) - (5.0 * a1_)) + (4.0 * a2_)) - a3_) + (f_1 * (((3.0 * (a1_ - a2_)) + a3_) - a0_))))));
}

metal::float4 rest(
    constant U& u
) {
    float _e3 = u.S.x;
    float _e9 = u.S.y;
    return metal::float4(20.0, _e3 - 20.0, 20.0, _e9 - 20.0);
}

metal::float4 wl(
    metal::float2 p_2,
    constant U& u
) {
    float _e3 = u.pad;
    if (_e3 < 0.5) {
        metal::float4 _e6 = rest(u);
        return _e6;
    }
    metal::float2 _e12 = u.S;
    metal::float2 a_1 = (p_2 - metal::float2(20.0)) / (_e12 - metal::float2(40.0));
    metal::float4 _e17 = rest(u);
    metal::float4 _e19 = bul(a_1.y, u);
    metal::float4 _e22 = bul(a_1.x, u);
    return _e17 + (metal::float4(_e19.xy, _e22.zw) * metal::float4(-1.0, 1.0, -1.0, 1.0));
}

float kr(
    constant U& u
) {
    float _e3 = u.wb.w;
    return metal::min(_e3 * 0.76, 60.0);
}

float sdw(
    metal::float2 p_3,
    metal::float4 w,
    constant U& u
) {
    float _e2 = kr(u);
    metal::float2 a_2 = (metal::abs(p_3 - (metal::float2(w.x + w.y, w.z + w.w) * 0.5)) - (metal::float2(w.y - w.x, w.w - w.z) * 0.5)) + metal::float2(_e2);
    return (metal::length(metal::max(a_2, metal::float2(0.0))) + metal::min(metal::max(a_2.x, a_2.y), 0.0)) - _e2;
}

float sdb(
    metal::float2 p_4,
    constant U& u
) {
    metal::float4 _e1 = wl(p_4, u);
    float _e2 = sdw(p_4, _e1, u);
    return _e2;
}

metal::float2 lies(
    metal::float3 x,
    constant U& u
) {
    metal::float2 _e3 = u.S;
    metal::float2 _e9 = u.S;
    return (_e3 * 0.5) + (((x.xy - (_e9 * 0.5)) * 430.0) / metal::float2(metal::max(430.0 + x.z, 100.0)));
}

float vz(
    metal::float3 x_1,
    constant U& u
) {
    metal::float2 _e3 = u.S;
    metal::float3 _e11 = u.fwd;
    return metal::dot(x_1 - metal::float3(_e3 * 0.5, 125.0), _e11) + 125.0;
}

metal::float3 on(
    metal::float3 x_2,
    constant U& u
) {
    metal::float3 _e3 = u.eye;
    metal::float3 a_3 = x_2 - _e3;
    float _e7 = u.focal;
    metal::float3 _e10 = u.fwd;
    float k = _e7 / metal::max(metal::dot(a_3, _e10), 40.0);
    metal::float2 _e17 = u.S;
    metal::float3 _e22 = u.right;
    metal::float3 _e26 = u.up;
    return metal::float3((_e17 * 0.5) + (metal::float2(metal::dot(a_3, _e22), metal::dot(a_3, _e26)) * k), k);
}

metal::float2 nrm(
    metal::float2 p_5,
    constant U& u
) {
    metal::float2 e = metal::float2(1.5, 0.0);
    float _e6 = sdb(p_5 + e.xy, u);
    float _e9 = sdb(p_5 - e.xy, u);
    float _e13 = sdb(p_5 + e.yx, u);
    float _e16 = sdb(p_5 - e.yx, u);
    return metal::normalize(metal::float2(_e6 - _e9, _e13 - _e16) + metal::float2(0.00001));
}

metal::float3 cell(
    metal::float3 x_3,
    constant U& u
) {
    metal::float2 _e7 = u.S;
    return metal::float3((x_3.xy - metal::float2(20.0)) / (_e7 - metal::float2(40.0)), x_3.z / 250.0);
}

metal::float2 hug(
    metal::float2 v,
    metal::float2 p_6,
    float dt,
    constant U& u
) {
    metal::float4 _e3 = rest(u);
    float _e4 = sdw(p_6, _e3, u);
    if (_e4 > 0.0) {
        return metal::float2(0.0);
    }
    if (_e4 < -12.0) {
        return v;
    }
    metal::float2 e_1 = metal::float2(1.5, 0.0);
    metal::float4 _e16 = rest(u);
    float _e17 = sdw(p_6 + e_1.xy, _e16, u);
    metal::float4 _e20 = rest(u);
    float _e21 = sdw(p_6 - e_1.xy, _e20, u);
    metal::float4 _e25 = rest(u);
    float _e26 = sdw(p_6 + e_1.yx, _e25, u);
    metal::float4 _e29 = rest(u);
    float _e30 = sdw(p_6 - e_1.yx, _e29, u);
    metal::float2 n = metal::normalize(metal::float2(_e17 - _e21, _e26 - _e30) + metal::float2(0.00001));
    float k_1 = metal::smoothstep(0.0, 10.0, -(_e4));
    float un = metal::dot(v, n);
    return ((v - (un * n)) / metal::float2(1.0 + ((dt * 7.0) * (1.0 - k_1)))) + ((n * un) * ((un > 0.0) ? k_1 : 1.0));
}

struct blurx_vsInput {
};
struct blurx_vsOutput {
    metal::float4 p [[position]];
    metal::float2 v [[user(loc0), center_perspective]];
};
vertex blurx_vsOutput blurx_vs(
  uint i [[vertex_id]]
) {
    metal::float2 q = metal::float2(static_cast<float>((i << 1u) & 2u), static_cast<float>(i & 2u));
    const auto _tmp = V {metal::float4((q.x * 2.0) - 1.0, 1.0 - (q.y * 2.0), 0.0, 1.0), q};
    return blurx_vsOutput { _tmp.p, _tmp.v };
}


struct blurx_fsInput {
    metal::float2 v_1 [[user(loc0), center_perspective]];
};
struct blurx_fsOutput {
    metal::float4 member_1 [[color(0)]];
};
fragment blurx_fsOutput blurx_fs(
  blurx_fsInput varyings_1 [[stage_in]]
, metal::float4 p_7 [[position]]
, constant U& u [[buffer(0)]]
, metal::sampler smp [[sampler(1)]]
, metal::texture2d<float, metal::access::sample> X [[texture(2)]]
) {
    const V o = { p_7, varyings_1.v_1 };
    metal::float4 c = metal::float4(0.0);
    float s = 0.0;
    int i_1 = -7;
    float _e10 = u.t;
    metal::float2 d = (metal::float2(1.1, 0.0) / static_cast<metal::float2>(metal::uint2(X.get_width(), X.get_height()))) * (1.0 + (_e10 * 0.0));
    uint2 loop_bound = uint2(4294967295u);
    bool loop_init = true;
    while(true) {
        if (metal::all(loop_bound == uint2(0u))) { break; }
        loop_bound -= uint2(loop_bound.y == 0u, 1u);
        if (!loop_init) {
            int _e46 = i_1;
            i_1 = as_type<int>(as_type<uint>(_e46) + as_type<uint>(1));
        }
        loop_init = false;
        int _e23 = i_1;
        if (_e23 <= 7) {
        } else {
            break;
        }
        {
            int _e26 = i_1;
            float f_2 = static_cast<float>(_e26);
            float w_1 = metal::exp((-(f_2) * f_2) / 18.0);
            metal::float4 _e33 = c;
            metal::float4 _e40 = X.sample(smp, o.v + (d * f_2), metal::level(0.0));
            c = _e33 + (_e40 * w_1);
            float _e43 = s;
            s = _e43 + w_1;
        }
    }
    metal::float4 _e48 = c;
    float _e49 = s;
    return blurx_fsOutput { _e48 / metal::float4(_e49) };
}

}

// ===== blury =====
namespace n_blury {


struct type_4 {
    metal::float4 inner[4];
};
struct type_5 {
    metal::float4 inner[8];
};
struct type_6 {
    metal::float4 inner[64];
};
struct U {
    metal::float2 S;
    float t;
    float dt;
    metal::packed_float3 B;
    float fl;
    metal::float2 Q;
    metal::float2 V;
    metal::float4 O0_;
    metal::float4 O1_;
    metal::float4 O2_;
    metal::packed_float3 A;
    float gz;
    metal::packed_float3 C;
    float sd;
    metal::float2 Z;
    float ce;
    float dk;
    float held;
    float calm;
    float nh;
    float pad;
    type_4 G;
    type_4 GV;
    type_4 J;
    type_5 H;
    type_6 D;
    metal::packed_float3 eye;
    float focal;
    metal::packed_float3 right;
    float _a;
    metal::packed_float3 up;
    float _b;
    metal::packed_float3 fwd;
    float _c;
    metal::float4 wb;
    type_4 GS;
    type_4 JW;
    metal::float4 MA;
    metal::float4 MC;
};
struct V {
    metal::float4 p;
    metal::float2 v;
    char _pad2[8];
};
constant uint INK = 8000u;

float hs(
    metal::float2 p
) {
    return metal::fract(metal::sin(metal::dot(p, metal::float2(41.3, 289.1))) * 43758.5);
}

float ns(
    metal::float2 p_1
) {
    metal::float2 f = {};
    metal::float2 i_2 = metal::floor(p_1);
    f = metal::fract(p_1);
    metal::float2 _e4 = f;
    metal::float2 _e5 = f;
    metal::float2 _e7 = f;
    f = (_e4 * _e5) * (metal::float2(3.0) - (2.0 * _e7));
    float _e14 = hs(i_2);
    float _e19 = hs(i_2 + metal::float2(1.0, 0.0));
    float _e21 = f.x;
    float _e27 = hs(i_2 + metal::float2(0.0, 1.0));
    float _e32 = hs(i_2 + metal::float2(1.0, 1.0));
    float _e34 = f.x;
    float _e37 = f.y;
    return metal::mix(metal::mix(_e14, _e19, _e21), metal::mix(_e27, _e32, _e34), _e37);
}

int naga_f2i32(float value) {
    return static_cast<int>(metal::clamp(value, -2147483600.0, 2147483500.0));
}

metal::float4 bul(
    float a,
    constant U& u
) {
    float x_4 = metal::clamp(a, 0.0, 1.0) * 63.0;
    int i_3 = naga_f2i32(metal::floor(x_4));
    float f_1 = metal::fract(x_4);
    metal::float4 a0_ = u.D.inner[metal::max(as_type<int>(as_type<uint>(i_3) - as_type<uint>(1)), 0)];
    metal::float4 a1_ = u.D.inner[i_3];
    metal::float4 a2_ = u.D.inner[metal::min(as_type<int>(as_type<uint>(i_3) + as_type<uint>(1)), 63)];
    metal::float4 a3_ = u.D.inner[metal::min(as_type<int>(as_type<uint>(i_3) + as_type<uint>(2)), 63)];
    return a1_ + ((0.5 * f_1) * ((a2_ - a0_) + (f_1 * (((((2.0 * a0_) - (5.0 * a1_)) + (4.0 * a2_)) - a3_) + (f_1 * (((3.0 * (a1_ - a2_)) + a3_) - a0_))))));
}

metal::float4 rest(
    constant U& u
) {
    float _e3 = u.S.x;
    float _e9 = u.S.y;
    return metal::float4(20.0, _e3 - 20.0, 20.0, _e9 - 20.0);
}

metal::float4 wl(
    metal::float2 p_2,
    constant U& u
) {
    float _e3 = u.pad;
    if (_e3 < 0.5) {
        metal::float4 _e6 = rest(u);
        return _e6;
    }
    metal::float2 _e12 = u.S;
    metal::float2 a_1 = (p_2 - metal::float2(20.0)) / (_e12 - metal::float2(40.0));
    metal::float4 _e17 = rest(u);
    metal::float4 _e19 = bul(a_1.y, u);
    metal::float4 _e22 = bul(a_1.x, u);
    return _e17 + (metal::float4(_e19.xy, _e22.zw) * metal::float4(-1.0, 1.0, -1.0, 1.0));
}

float kr(
    constant U& u
) {
    float _e3 = u.wb.w;
    return metal::min(_e3 * 0.76, 60.0);
}

float sdw(
    metal::float2 p_3,
    metal::float4 w,
    constant U& u
) {
    float _e2 = kr(u);
    metal::float2 a_2 = (metal::abs(p_3 - (metal::float2(w.x + w.y, w.z + w.w) * 0.5)) - (metal::float2(w.y - w.x, w.w - w.z) * 0.5)) + metal::float2(_e2);
    return (metal::length(metal::max(a_2, metal::float2(0.0))) + metal::min(metal::max(a_2.x, a_2.y), 0.0)) - _e2;
}

float sdb(
    metal::float2 p_4,
    constant U& u
) {
    metal::float4 _e1 = wl(p_4, u);
    float _e2 = sdw(p_4, _e1, u);
    return _e2;
}

metal::float2 lies(
    metal::float3 x,
    constant U& u
) {
    metal::float2 _e3 = u.S;
    metal::float2 _e9 = u.S;
    return (_e3 * 0.5) + (((x.xy - (_e9 * 0.5)) * 430.0) / metal::float2(metal::max(430.0 + x.z, 100.0)));
}

float vz(
    metal::float3 x_1,
    constant U& u
) {
    metal::float2 _e3 = u.S;
    metal::float3 _e11 = u.fwd;
    return metal::dot(x_1 - metal::float3(_e3 * 0.5, 125.0), _e11) + 125.0;
}

metal::float3 on(
    metal::float3 x_2,
    constant U& u
) {
    metal::float3 _e3 = u.eye;
    metal::float3 a_3 = x_2 - _e3;
    float _e7 = u.focal;
    metal::float3 _e10 = u.fwd;
    float k = _e7 / metal::max(metal::dot(a_3, _e10), 40.0);
    metal::float2 _e17 = u.S;
    metal::float3 _e22 = u.right;
    metal::float3 _e26 = u.up;
    return metal::float3((_e17 * 0.5) + (metal::float2(metal::dot(a_3, _e22), metal::dot(a_3, _e26)) * k), k);
}

metal::float2 nrm(
    metal::float2 p_5,
    constant U& u
) {
    metal::float2 e = metal::float2(1.5, 0.0);
    float _e6 = sdb(p_5 + e.xy, u);
    float _e9 = sdb(p_5 - e.xy, u);
    float _e13 = sdb(p_5 + e.yx, u);
    float _e16 = sdb(p_5 - e.yx, u);
    return metal::normalize(metal::float2(_e6 - _e9, _e13 - _e16) + metal::float2(0.00001));
}

metal::float3 cell(
    metal::float3 x_3,
    constant U& u
) {
    metal::float2 _e7 = u.S;
    return metal::float3((x_3.xy - metal::float2(20.0)) / (_e7 - metal::float2(40.0)), x_3.z / 250.0);
}

metal::float2 hug(
    metal::float2 v,
    metal::float2 p_6,
    float dt,
    constant U& u
) {
    metal::float4 _e3 = rest(u);
    float _e4 = sdw(p_6, _e3, u);
    if (_e4 > 0.0) {
        return metal::float2(0.0);
    }
    if (_e4 < -12.0) {
        return v;
    }
    metal::float2 e_1 = metal::float2(1.5, 0.0);
    metal::float4 _e16 = rest(u);
    float _e17 = sdw(p_6 + e_1.xy, _e16, u);
    metal::float4 _e20 = rest(u);
    float _e21 = sdw(p_6 - e_1.xy, _e20, u);
    metal::float4 _e25 = rest(u);
    float _e26 = sdw(p_6 + e_1.yx, _e25, u);
    metal::float4 _e29 = rest(u);
    float _e30 = sdw(p_6 - e_1.yx, _e29, u);
    metal::float2 n = metal::normalize(metal::float2(_e17 - _e21, _e26 - _e30) + metal::float2(0.00001));
    float k_1 = metal::smoothstep(0.0, 10.0, -(_e4));
    float un = metal::dot(v, n);
    return ((v - (un * n)) / metal::float2(1.0 + ((dt * 7.0) * (1.0 - k_1)))) + ((n * un) * ((un > 0.0) ? k_1 : 1.0));
}

struct blury_vsInput {
};
struct blury_vsOutput {
    metal::float4 p [[position]];
    metal::float2 v [[user(loc0), center_perspective]];
};
vertex blury_vsOutput blury_vs(
  uint i [[vertex_id]]
) {
    metal::float2 q = metal::float2(static_cast<float>((i << 1u) & 2u), static_cast<float>(i & 2u));
    const auto _tmp = V {metal::float4((q.x * 2.0) - 1.0, 1.0 - (q.y * 2.0), 0.0, 1.0), q};
    return blury_vsOutput { _tmp.p, _tmp.v };
}


struct blury_fsInput {
    metal::float2 v_1 [[user(loc0), center_perspective]];
};
struct blury_fsOutput {
    metal::float4 member_1 [[color(0)]];
};
fragment blury_fsOutput blury_fs(
  blury_fsInput varyings_1 [[stage_in]]
, metal::float4 p_7 [[position]]
, constant U& u [[buffer(0)]]
, metal::sampler smp [[sampler(1)]]
, metal::texture2d<float, metal::access::sample> X [[texture(2)]]
) {
    const V o = { p_7, varyings_1.v_1 };
    metal::float4 c = metal::float4(0.0);
    float s = 0.0;
    int i_1 = -7;
    float _e10 = u.t;
    metal::float2 d = (metal::float2(0.0, 1.1) / static_cast<metal::float2>(metal::uint2(X.get_width(), X.get_height()))) * (1.0 + (_e10 * 0.0));
    uint2 loop_bound = uint2(4294967295u);
    bool loop_init = true;
    while(true) {
        if (metal::all(loop_bound == uint2(0u))) { break; }
        loop_bound -= uint2(loop_bound.y == 0u, 1u);
        if (!loop_init) {
            int _e46 = i_1;
            i_1 = as_type<int>(as_type<uint>(_e46) + as_type<uint>(1));
        }
        loop_init = false;
        int _e23 = i_1;
        if (_e23 <= 7) {
        } else {
            break;
        }
        {
            int _e26 = i_1;
            float f_2 = static_cast<float>(_e26);
            float w_1 = metal::exp((-(f_2) * f_2) / 18.0);
            metal::float4 _e33 = c;
            metal::float4 _e40 = X.sample(smp, o.v + (d * f_2), metal::level(0.0));
            c = _e33 + (_e40 * w_1);
            float _e43 = s;
            s = _e43 + w_1;
        }
    }
    metal::float4 _e48 = c;
    float _e49 = s;
    return blury_fsOutput { _e48 / metal::float4(_e49) };
}

}

// ===== f_carry =====
namespace n_f_carry {


struct type_3 {
    metal::float4 inner[4];
};
struct U {
    metal::packed_float3 lo;
    float dt;
    metal::packed_float3 size;
    float k;
    metal::float4 B;
    metal::packed_float3 V;
    float hole;
    float nu;
    float G;
    float lam;
    float yi;
    float slip;
    float fade;
    float warm;
    float cap;
    float mac;
    float p0_;
    float p1_;
    float p2_;
    type_3 fp;
    type_3 fv;
    type_3 hp;
    type_3 hn;
    metal::int4 dims;
};
struct type_6 {
    metal::int3 inner[3];
};
constant type_6 D = type_6 {{metal::int3(1, 0, 0), metal::int3(0, 1, 0), metal::int3(0, 0, 1)}};

metal::float3 hh(
    constant U& u
) {
    metal::float3 _e2 = u.size;
    metal::int4 _e5 = u.dims;
    return _e2 / static_cast<metal::float3>(_e5.xyz);
}

metal::float3 at(
    metal::int3 i,
    constant U& u
) {
    metal::float3 _e3 = u.lo;
    metal::float3 _e8 = hh(u);
    return _e3 + ((static_cast<metal::float3>(i) + metal::float3(0.5)) * _e8);
}

float sdw(
    metal::float2 p,
    constant U& u
) {
    metal::float3 _e3 = u.size;
    metal::float2 c = _e3.xy * 0.5;
    metal::float3 _e9 = u.lo;
    float _e17 = u.k;
    metal::float2 a_2 = (metal::abs((p - _e9.xy) - c) - c) + metal::float2(_e17);
    float _e32 = u.k;
    return (metal::length(metal::max(a_2, metal::float2(0.0))) + metal::min(metal::max(a_2.x, a_2.y), 0.0)) - _e32;
}

float sdb(
    metal::float3 p_1,
    constant U& u
) {
    metal::float4 _e3 = u.B;
    float _e10 = u.B.w;
    return metal::length(p_1 - _e3.xyz) - _e10;
}

bool inn(
    metal::int3 i_1,
    constant U& u
) {
    bool local = {};
    if (metal::all(i_1 >= metal::int3(0))) {
        metal::int4 _e9 = u.dims;
        local = metal::all(i_1 < _e9.xyz);
    } else {
        local = false;
    }
    bool _e14 = local;
    return _e14;
}

metal::float3 keep(
    metal::float3 q0_,
    constant U& u
) {
    metal::float3 q = {};
    metal::float3 _e1 = hh(u);
    metal::float3 m = _e1 * 0.5;
    metal::float3 _e6 = u.lo;
    metal::float3 _e10 = u.lo;
    metal::float3 _e13 = u.size;
    q = metal::clamp(q0_, _e6 + m, (_e10 + _e13) - m);
    metal::float3 _e18 = q;
    float _e20 = sdw(_e18.xy, u);
    float s_1 = _e20 + m.x;
    if (s_1 > 0.0) {
        metal::float2 e_1 = metal::float2(1.0, 0.0);
        metal::float3 _e28 = q;
        float _e31 = sdw(_e28.xy + e_1, u);
        metal::float3 _e32 = q;
        float _e35 = sdw(_e32.xy - e_1, u);
        metal::float3 _e37 = q;
        float _e41 = sdw(_e37.xy + e_1.yx, u);
        metal::float3 _e42 = q;
        float _e46 = sdw(_e42.xy - e_1.yx, u);
        metal::float2 g = metal::float2(_e31 - _e35, _e41 - _e46);
        metal::float3 _e49 = q;
        float _e56 = q.z;
        q = metal::float3(_e49.xy - ((g * 0.5) * s_1), _e56);
    }
    metal::float3 _e58 = q;
    return _e58;
}

metal::float4 tame(
    metal::float4 v,
    constant U& u
) {
    metal::bool4 bad = (as_type<metal::uint4>(v) & metal::uint4(2139095040u)) == metal::uint4(2139095040u);
    metal::float4 w = metal::select(v, metal::float4(0.0), bad);
    float _e14 = u.cap;
    return metal::float4(w.xyz * metal::min(1.0, _e14 / metal::max(metal::length(w.xyz), 1.0)), metal::clamp(w.w, 0.0, 1.25));
}

metal::float2 face(
    metal::int3 i_2,
    int a_1,
    constant U& u
) {
    bool local_1 = {};
    bool local_2 = {};
    bool local_3 = {};
    if (!((i_2[a_1] == 0))) {
        metal::int4 _e11 = u.dims;
        local_1 = i_2[a_1] == _e11.xyz[a_1];
    } else {
        local_1 = true;
    }
    bool _e16 = local_1;
    if (_e16) {
        if (!((a_1 < 2))) {
            local_2 = i_2.z > 0;
        } else {
            local_2 = true;
        }
        bool _e26 = local_2;
        if (!(_e26)) {
            float _e32 = u.hole;
            local_3 = _e32 <= 0.0;
        } else {
            local_3 = true;
        }
        bool _e36 = local_3;
        if (_e36) {
            return metal::float2(0.0);
        }
        metal::float3 _e39 = at(i_2, u);
        metal::float3 _e44 = hh(u);
        metal::float3 p_2 = _e39 - ((metal::float3(0.0, 0.0, 1.0) * _e44) * 0.5);
        float _e51 = u.hole;
        metal::float4 _e55 = u.B;
        metal::float3 _e60 = hh(u);
        float _e69 = sdw(p_2.xy, u);
        metal::float3 _e70 = hh(u);
        float _e79 = sdb(p_2, u);
        metal::float3 _e80 = hh(u);
        return metal::float2(metal::clamp(0.5 + ((_e51 - metal::length(p_2.xy - _e55.xy)) / _e60.x), 0.0, 1.0) * metal::clamp(0.5 - (_e69 / _e70.x), 0.0, 1.0), metal::clamp(0.5 - (_e79 / _e80.x), 0.0, 1.0));
    }
    metal::float3 _e89 = at(i_2, u);
    metal::float3 _e93 = hh(u);
    metal::float3 p_3 = _e89 - ((static_cast<metal::float3>(D.inner[a_1]) * _e93) * 0.5);
    metal::float3 _e98 = hh(u);
    float h = _e98.x;
    float _e101 = sdw(p_3.xy, u);
    float _e108 = sdb(p_3, u);
    return metal::float2(metal::clamp(0.5 - (_e101 / h), 0.0, 1.0), metal::clamp(0.5 - (_e108 / h), 0.0, 1.0));
}

struct f_carry_mainInput {
};
[[max_total_threads_per_threadgroup(64)]] kernel void f_carry_main(
  metal::uint3 id [[thread_position_in_grid]]
, constant U& u [[buffer(0)]]
, metal::sampler sm [[sampler(1)]]
, metal::texture3d<float, metal::access::sample> S [[texture(2)]]
, metal::texture3d<float, metal::access::sample> E [[texture(3)]]
, metal::texture3d<float, metal::access::write> o [[texture(4)]]
, metal::texture3d<float, metal::access::write> oe [[texture(5)]]
) {
    float s = 0.0;
    int a = 0;
    metal::float3 e = {};
    metal::int3 i_3 = static_cast<metal::int3>(id);
    metal::float3 _e2 = hh(u);
    metal::float3 _e3 = at(i_3, u);
    float _e6 = u.p0_;
    if (_e6 > 0.0) {
        o.write(metal::float4(0.0), metal::uint3(i_3));
        oe.write(metal::float4(0.0), metal::uint3(i_3));
        return;
    }
    metal::float4 _e17 = S.read(metal::uint3(i_3), 0);
    metal::float3 v_1 = _e17.xyz;
    float _e21 = u.dt;
    metal::float3 _e24 = keep(_e3 - (v_1 * _e21), u);
    metal::float3 _e27 = u.lo;
    metal::float3 _e31 = u.size;
    metal::float3 q_1 = (_e24 - _e27) / _e31;
    metal::float4 _e37 = S.sample(sm, q_1, metal::level(0.0));
    o.write(_e37, metal::uint3(i_3));
    metal::float4 _e40 = E.read(metal::uint3(i_3), 0);
    metal::float3 e0_ = _e40.xyz;
    uint2 loop_bound = uint2(4294967295u);
    bool loop_init = true;
    while(true) {
        if (metal::all(loop_bound == uint2(0u))) { break; }
        loop_bound -= uint2(loop_bound.y == 0u, 1u);
        if (!loop_init) {
            int _e89 = a;
            a = as_type<int>(as_type<uint>(_e89) + as_type<uint>(1));
        }
        loop_init = false;
        int _e46 = a;
        if (_e46 < 3) {
        } else {
            break;
        }
        {
            int _e51 = a;
            metal::int4 _e56 = u.dims;
            metal::float4 _e63 = E.read(metal::uint3(metal::min(as_type<metal::int3>(as_type<metal::uint3>(i_3) + as_type<metal::uint3>(D.inner[_e51])), as_type<metal::int3>(as_type<metal::uint3>(_e56.xyz) - as_type<metal::uint3>(metal::int3(1))))), 0);
            int _e67 = a;
            metal::float4 _e74 = E.read(metal::uint3(metal::max(as_type<metal::int3>(as_type<metal::uint3>(i_3) - as_type<metal::uint3>(D.inner[_e67])), metal::int3(0))), 0);
            metal::float3 g_1 = _e63.xyz - _e74.xyz;
            float _e77 = s;
            int _e79 = a;
            int _e83 = a;
            s = _e77 + (metal::dot(g_1, g_1) / ((4.0 * _e2[_e79]) * _e2[_e83]));
        }
    }
    float _e91 = s;
    float _e95 = u.yi;
    float _e107 = u.lam;
    float r = (1.0 + (6.0 * metal::max(0.0, (metal::sqrt(_e91) / _e95) - 1.0))) / _e107;
    metal::float4 _e112 = E.sample(sm, q_1, metal::level(0.0));
    float _e116 = u.dt;
    float _e123 = u.dt;
    e = (_e112.xyz * metal::exp(-(_e116) * r)) + (v_1 * _e123);
    metal::float3 _e127 = e;
    metal::float3 _e131 = e;
    e = _e127 * metal::min(1.0, (4.0 * _e2.x) / metal::max(metal::length(_e131), 0.01));
    float _e140 = sdw(_e3.xy, u);
    if (_e140 > (_e2.x * 0.5)) {
        e = metal::float3(0.0);
    }
    metal::float3 _e148 = e;
    metal::float4 _e151 = tame(metal::float4(_e148, 0.0), u);
    oe.write(_e151, metal::uint3(i_3));
    return;
}

}

// ===== f_push =====
namespace n_f_push {


struct type_3 {
    metal::float4 inner[4];
};
struct U {
    metal::packed_float3 lo;
    float dt;
    metal::packed_float3 size;
    float k;
    metal::float4 B;
    metal::packed_float3 V;
    float hole;
    float nu;
    float G;
    float lam;
    float yi;
    float slip;
    float fade;
    float warm;
    float cap;
    float mac;
    float p0_;
    float p1_;
    float p2_;
    type_3 fp;
    type_3 fv;
    type_3 hp;
    type_3 hn;
    metal::int4 dims;
};
struct type_6 {
    metal::int3 inner[3];
};
constant type_6 D = type_6 {{metal::int3(1, 0, 0), metal::int3(0, 1, 0), metal::int3(0, 0, 1)}};

metal::float3 hh(
    constant U& u
) {
    metal::float3 _e2 = u.size;
    metal::int4 _e5 = u.dims;
    return _e2 / static_cast<metal::float3>(_e5.xyz);
}

metal::float3 at(
    metal::int3 i,
    constant U& u
) {
    metal::float3 _e3 = u.lo;
    metal::float3 _e8 = hh(u);
    return _e3 + ((static_cast<metal::float3>(i) + metal::float3(0.5)) * _e8);
}

float sdw(
    metal::float2 p,
    constant U& u
) {
    metal::float3 _e3 = u.size;
    metal::float2 c = _e3.xy * 0.5;
    metal::float3 _e9 = u.lo;
    float _e17 = u.k;
    metal::float2 a_3 = (metal::abs((p - _e9.xy) - c) - c) + metal::float2(_e17);
    float _e32 = u.k;
    return (metal::length(metal::max(a_3, metal::float2(0.0))) + metal::min(metal::max(a_3.x, a_3.y), 0.0)) - _e32;
}

float sdb(
    metal::float3 p_1,
    constant U& u
) {
    metal::float4 _e3 = u.B;
    float _e10 = u.B.w;
    return metal::length(p_1 - _e3.xyz) - _e10;
}

bool inn(
    metal::int3 i_1,
    constant U& u
) {
    bool local = {};
    if (metal::all(i_1 >= metal::int3(0))) {
        metal::int4 _e9 = u.dims;
        local = metal::all(i_1 < _e9.xyz);
    } else {
        local = false;
    }
    bool _e14 = local;
    return _e14;
}

metal::float3 keep(
    metal::float3 q0_,
    constant U& u
) {
    metal::float3 q = {};
    metal::float3 _e1 = hh(u);
    metal::float3 m = _e1 * 0.5;
    metal::float3 _e6 = u.lo;
    metal::float3 _e10 = u.lo;
    metal::float3 _e13 = u.size;
    q = metal::clamp(q0_, _e6 + m, (_e10 + _e13) - m);
    metal::float3 _e18 = q;
    float _e20 = sdw(_e18.xy, u);
    float s_1 = _e20 + m.x;
    if (s_1 > 0.0) {
        metal::float2 e_1 = metal::float2(1.0, 0.0);
        metal::float3 _e28 = q;
        float _e31 = sdw(_e28.xy + e_1, u);
        metal::float3 _e32 = q;
        float _e35 = sdw(_e32.xy - e_1, u);
        metal::float3 _e37 = q;
        float _e41 = sdw(_e37.xy + e_1.yx, u);
        metal::float3 _e42 = q;
        float _e46 = sdw(_e42.xy - e_1.yx, u);
        metal::float2 g = metal::float2(_e31 - _e35, _e41 - _e46);
        metal::float3 _e49 = q;
        float _e56 = q.z;
        q = metal::float3(_e49.xy - ((g * 0.5) * s_1), _e56);
    }
    metal::float3 _e58 = q;
    return _e58;
}

metal::float4 tame(
    metal::float4 v_1,
    constant U& u
) {
    metal::bool4 bad = (as_type<metal::uint4>(v_1) & metal::uint4(2139095040u)) == metal::uint4(2139095040u);
    metal::float4 w_1 = metal::select(v_1, metal::float4(0.0), bad);
    float _e14 = u.cap;
    return metal::float4(w_1.xyz * metal::min(1.0, _e14 / metal::max(metal::length(w_1.xyz), 1.0)), metal::clamp(w_1.w, 0.0, 1.25));
}

metal::float2 face(
    metal::int3 i_2,
    int a_2,
    constant U& u
) {
    bool local_1 = {};
    bool local_2 = {};
    bool local_3 = {};
    if (!((i_2[a_2] == 0))) {
        metal::int4 _e11 = u.dims;
        local_1 = i_2[a_2] == _e11.xyz[a_2];
    } else {
        local_1 = true;
    }
    bool _e16 = local_1;
    if (_e16) {
        if (!((a_2 < 2))) {
            local_2 = i_2.z > 0;
        } else {
            local_2 = true;
        }
        bool _e26 = local_2;
        if (!(_e26)) {
            float _e32 = u.hole;
            local_3 = _e32 <= 0.0;
        } else {
            local_3 = true;
        }
        bool _e36 = local_3;
        if (_e36) {
            return metal::float2(0.0);
        }
        metal::float3 _e39 = at(i_2, u);
        metal::float3 _e44 = hh(u);
        metal::float3 p_2 = _e39 - ((metal::float3(0.0, 0.0, 1.0) * _e44) * 0.5);
        float _e51 = u.hole;
        metal::float4 _e55 = u.B;
        metal::float3 _e60 = hh(u);
        float _e69 = sdw(p_2.xy, u);
        metal::float3 _e70 = hh(u);
        float _e79 = sdb(p_2, u);
        metal::float3 _e80 = hh(u);
        return metal::float2(metal::clamp(0.5 + ((_e51 - metal::length(p_2.xy - _e55.xy)) / _e60.x), 0.0, 1.0) * metal::clamp(0.5 - (_e69 / _e70.x), 0.0, 1.0), metal::clamp(0.5 - (_e79 / _e80.x), 0.0, 1.0));
    }
    metal::float3 _e89 = at(i_2, u);
    metal::float3 _e93 = hh(u);
    metal::float3 p_3 = _e89 - ((static_cast<metal::float3>(D.inner[a_2]) * _e93) * 0.5);
    metal::float3 _e98 = hh(u);
    float h = _e98.x;
    float _e101 = sdw(p_3.xy, u);
    float _e108 = sdb(p_3, u);
    return metal::float2(metal::clamp(0.5 - (_e101 / h), 0.0, 1.0), metal::clamp(0.5 - (_e108 / h), 0.0, 1.0));
}
metal::int3 naga_f2i32(metal::float3 value) {
    return static_cast<metal::int3>(metal::clamp(value, -2147483600.0, 2147483500.0));
}


struct f_push_mainInput {
};
[[max_total_threads_per_threadgroup(64)]] kernel void f_push_main(
  metal::uint3 id [[thread_position_in_grid]]
, constant U& u [[buffer(0)]]
, metal::sampler sm [[sampler(1)]]
, metal::texture3d<float, metal::access::sample> S [[texture(2)]]
, metal::texture3d<float, metal::access::sample> F [[texture(3)]]
, metal::texture3d<float, metal::access::sample> E [[texture(4)]]
, metal::texture3d<float, metal::access::write> o [[texture(5)]]
) {
    metal::float4 w = {};
    metal::float4 a = metal::float4(1000000000.0);
    metal::float4 b = {};
    int n = 0;
    metal::float3 f = metal::float3(0.0);
    int a_1 = 0;
    int s = {};
    metal::float3 e = {};
    metal::float3 v = {};
    float l = {};
    int n_1 = 0;
    metal::int3 i_3 = static_cast<metal::int3>(id);
    metal::float3 _e2 = hh(u);
    metal::float3 _e3 = at(i_3, u);
    metal::float4 v0_ = S.read(metal::uint3(i_3), 0);
    metal::float4 _e9 = F.read(metal::uint3(i_3), 0);
    w = _e9;
    float _e13 = u.mac;
    if (_e13 > 0.0) {
        float _e19 = u.dt;
        metal::float3 _e22 = keep(_e3 - (v0_.xyz * _e19), u);
        float _e28 = u.dt;
        metal::float3 _e31 = keep(_e3 + (v0_.xyz * _e28), u);
        metal::float3 _e34 = u.lo;
        metal::float3 _e38 = u.size;
        metal::float4 back = F.sample(sm, (_e31 - _e34) / _e38, metal::level(0.0));
        metal::float3 _e44 = u.lo;
        metal::int3 c_1 = naga_f2i32(metal::floor(((_e22 - _e44) / _e2) - metal::float3(0.5)));
        metal::float4 _e55 = a;
        b = -(_e55);
        uint2 loop_bound = uint2(4294967295u);
        bool loop_init = true;
        while(true) {
            if (metal::all(loop_bound == uint2(0u))) { break; }
            loop_bound -= uint2(loop_bound.y == 0u, 1u);
            if (!loop_init) {
                int _e94 = n;
                n = as_type<int>(as_type<uint>(_e94) + as_type<uint>(1));
            }
            loop_init = false;
            int _e60 = n;
            if (_e60 < 8) {
            } else {
                break;
            }
            {
                int _e64 = n;
                int _e67 = n;
                int _e72 = n;
                metal::int4 _e81 = u.dims;
                metal::float4 z = S.read(metal::uint3(metal::clamp(as_type<metal::int3>(as_type<metal::uint3>(c_1) + as_type<metal::uint3>(metal::int3(_e64 & 1, (_e67 >> 1u) & 1, _e72 >> 2u))), metal::int3(0), as_type<metal::int3>(as_type<metal::uint3>(_e81.xyz) - as_type<metal::uint3>(metal::int3(1))))), 0);
                metal::float4 _e89 = a;
                a = metal::min(_e89, z);
                metal::float4 _e91 = b;
                b = metal::max(_e91, z);
            }
        }
        metal::float4 _e96 = w;
        metal::float4 _e101 = a;
        metal::float4 _e102 = b;
        w = metal::clamp(_e96 + (0.5 * (v0_ - back)), _e101, _e102);
    }
    metal::float4 _e106 = E.read(metal::uint3(i_3), 0);
    metal::float3 e0_ = _e106.xyz;
    uint2 loop_bound_1 = uint2(4294967295u);
    bool loop_init_1 = true;
    while(true) {
        if (metal::all(loop_bound_1 == uint2(0u))) { break; }
        loop_bound_1 -= uint2(loop_bound_1.y == 0u, 1u);
        if (!loop_init_1) {
            int _e154 = a_1;
            a_1 = as_type<int>(as_type<uint>(_e154) + as_type<uint>(1));
        }
        loop_init_1 = false;
        int _e113 = a_1;
        if (_e113 < 3) {
        } else {
            break;
        }
        {
            s = -1;
            uint2 loop_bound_2 = uint2(4294967295u);
            bool loop_init_2 = true;
            while(true) {
                if (metal::all(loop_bound_2 == uint2(0u))) { break; }
                loop_bound_2 -= uint2(loop_bound_2.y == 0u, 1u);
                if (!loop_init_2) {
                    int _e150 = s;
                    s = as_type<int>(as_type<uint>(_e150) + as_type<uint>(2));
                }
                loop_init_2 = false;
                int _e118 = s;
                if (_e118 < 2) {
                } else {
                    break;
                }
                {
                    int _e122 = a_1;
                    int _e124 = s;
                    metal::int3 j = as_type<metal::int3>(as_type<metal::uint3>(i_3) + as_type<metal::uint3>(as_type<metal::int3>(as_type<metal::uint3>(D.inner[_e122]) * as_type<uint>(_e124))));
                    float _e129 = u.slip;
                    e = e0_ * _e129;
                    bool _e132 = inn(j, u);
                    if (_e132) {
                        metal::float4 _e135 = E.read(metal::uint3(j), 0);
                        e = _e135.xyz;
                    }
                    metal::float3 _e137 = f;
                    metal::float3 _e138 = e;
                    int _e142 = a_1;
                    int _e144 = a_1;
                    f = _e137 + (((_e138 - e0_) * 121.0) / metal::float3(_e2[_e142] * _e2[_e144]));
                }
            }
        }
    }
    metal::float4 _e156 = w;
    float _e160 = u.dt;
    float _e163 = u.G;
    metal::float3 _e165 = f;
    v = _e156.xyz + ((_e160 * _e163) * _e165);
    float _e170 = w.w;
    float _e173 = u.dt;
    float _e177 = u.fade;
    float _e182 = sdw(_e3.xy, u);
    float _e188 = u.size[2];
    l = _e170 * metal::exp(-(_e173) * (_e177 + (7.0 * (1.0 - metal::smoothstep(0.0, 1.6 * _e2.x, metal::min(-(_e182), metal::min(_e3.z, _e188 - _e3.z)))))));
    metal::float3 _e206 = u.V;
    float sp = metal::length(_e206);
    float _e208 = l;
    float _e213 = sdb(_e3, u);
    float _e220 = u.B.w;
    float _e228 = u.dt;
    l = _e208 + (((metal::min(1.0, sp / 900.0) * metal::exp(-(metal::max(_e213, 0.0)) / (_e220 * 0.45))) * _e228) * 5.0);
    uint2 loop_bound_3 = uint2(4294967295u);
    bool loop_init_3 = true;
    while(true) {
        if (metal::all(loop_bound_3 == uint2(0u))) { break; }
        loop_bound_3 -= uint2(loop_bound_3.y == 0u, 1u);
        if (!loop_init_3) {
            int _e342 = n_1;
            n_1 = as_type<int>(as_type<uint>(_e342) + as_type<uint>(1));
        }
        loop_init_3 = false;
        int _e235 = n_1;
        if (_e235 < 4) {
        } else {
            break;
        }
        {
            int _e240 = n_1;
            metal::float4 g_1 = u.fp.inner[_e240];
            if (g_1.w > 0.0) {
                metal::float3 z_1 = _e3 - g_1.xyz;
                float e_2 = metal::exp(-(metal::dot(z_1, z_1)) / ((g_1.w * g_1.w) * 3.0));
                metal::float3 _e257 = v;
                int _e260 = n_1;
                metal::float4 _e262 = u.fv.inner[_e260];
                float _e266 = u.dt;
                v = metal::mix(_e257, _e262.xyz, (1.0 - metal::exp((-(_e266) * 16.0) * e_2)) * 0.7);
                float _e277 = l;
                int _e280 = n_1;
                metal::float4 _e282 = u.fv.inner[_e280];
                float _e292 = u.dt;
                l = _e277 + (((metal::min(1.0, metal::length(_e282.xyz) / 700.0) * e_2) * _e292) * 6.0);
            }
            int _e299 = n_1;
            metal::float4 H = u.hp.inner[_e299];
            if (H.w > 0.0) {
                metal::float3 z_2 = _e3 - H.xyz;
                float _e312 = u.B.w;
                float _e316 = u.B.w;
                float e_3 = metal::exp(-(metal::dot(z_2, z_2)) / ((_e312 * _e316) * 1.2));
                metal::float3 _e322 = v;
                int _e325 = n_1;
                metal::float4 _e327 = u.hn.inner[_e325];
                v = _e322 - (((_e327.xyz * H.w) * 420.0) * e_3);
                float _e335 = l;
                l = _e335 + ((H.w * 0.55) * e_3);
            }
        }
    }
    float _e345 = sdw(_e3.xy, u);
    if (_e345 > (_e2.x * 0.5)) {
        v = metal::float3(0.0);
        l = 0.0;
    }
    metal::float3 _e354 = v;
    float _e355 = l;
    metal::float4 _e357 = tame(metal::float4(_e354, _e355), u);
    o.write(_e357, metal::uint3(i_3));
    return;
}

}

// ===== f_thick =====
namespace n_f_thick {


struct type_3 {
    metal::float4 inner[4];
};
struct U {
    metal::packed_float3 lo;
    float dt;
    metal::packed_float3 size;
    float k;
    metal::float4 B;
    metal::packed_float3 V;
    float hole;
    float nu;
    float G;
    float lam;
    float yi;
    float slip;
    float fade;
    float warm;
    float cap;
    float mac;
    float p0_;
    float p1_;
    float p2_;
    type_3 fp;
    type_3 fv;
    type_3 hp;
    type_3 hn;
    metal::int4 dims;
};
struct type_6 {
    metal::int3 inner[3];
};
constant type_6 D = type_6 {{metal::int3(1, 0, 0), metal::int3(0, 1, 0), metal::int3(0, 0, 1)}};

metal::float3 hh(
    constant U& u
) {
    metal::float3 _e2 = u.size;
    metal::int4 _e5 = u.dims;
    return _e2 / static_cast<metal::float3>(_e5.xyz);
}

metal::float3 at(
    metal::int3 i,
    constant U& u
) {
    metal::float3 _e3 = u.lo;
    metal::float3 _e8 = hh(u);
    return _e3 + ((static_cast<metal::float3>(i) + metal::float3(0.5)) * _e8);
}

float sdw(
    metal::float2 p,
    constant U& u
) {
    metal::float3 _e3 = u.size;
    metal::float2 c = _e3.xy * 0.5;
    metal::float3 _e9 = u.lo;
    float _e17 = u.k;
    metal::float2 a_2 = (metal::abs((p - _e9.xy) - c) - c) + metal::float2(_e17);
    float _e32 = u.k;
    return (metal::length(metal::max(a_2, metal::float2(0.0))) + metal::min(metal::max(a_2.x, a_2.y), 0.0)) - _e32;
}

float sdb(
    metal::float3 p_1,
    constant U& u
) {
    metal::float4 _e3 = u.B;
    float _e10 = u.B.w;
    return metal::length(p_1 - _e3.xyz) - _e10;
}

bool inn(
    metal::int3 i_1,
    constant U& u
) {
    bool local = {};
    if (metal::all(i_1 >= metal::int3(0))) {
        metal::int4 _e9 = u.dims;
        local = metal::all(i_1 < _e9.xyz);
    } else {
        local = false;
    }
    bool _e14 = local;
    return _e14;
}

metal::float3 keep(
    metal::float3 q0_,
    constant U& u
) {
    metal::float3 q = {};
    metal::float3 _e1 = hh(u);
    metal::float3 m = _e1 * 0.5;
    metal::float3 _e6 = u.lo;
    metal::float3 _e10 = u.lo;
    metal::float3 _e13 = u.size;
    q = metal::clamp(q0_, _e6 + m, (_e10 + _e13) - m);
    metal::float3 _e18 = q;
    float _e20 = sdw(_e18.xy, u);
    float s_1 = _e20 + m.x;
    if (s_1 > 0.0) {
        metal::float2 e = metal::float2(1.0, 0.0);
        metal::float3 _e28 = q;
        float _e31 = sdw(_e28.xy + e, u);
        metal::float3 _e32 = q;
        float _e35 = sdw(_e32.xy - e, u);
        metal::float3 _e37 = q;
        float _e41 = sdw(_e37.xy + e.yx, u);
        metal::float3 _e42 = q;
        float _e46 = sdw(_e42.xy - e.yx, u);
        metal::float2 g = metal::float2(_e31 - _e35, _e41 - _e46);
        metal::float3 _e49 = q;
        float _e56 = q.z;
        q = metal::float3(_e49.xy - ((g * 0.5) * s_1), _e56);
    }
    metal::float3 _e58 = q;
    return _e58;
}

metal::float4 tame(
    metal::float4 v,
    constant U& u
) {
    metal::bool4 bad = (as_type<metal::uint4>(v) & metal::uint4(2139095040u)) == metal::uint4(2139095040u);
    metal::float4 w = metal::select(v, metal::float4(0.0), bad);
    float _e14 = u.cap;
    return metal::float4(w.xyz * metal::min(1.0, _e14 / metal::max(metal::length(w.xyz), 1.0)), metal::clamp(w.w, 0.0, 1.25));
}

metal::float2 face(
    metal::int3 i_2,
    int a_1,
    constant U& u
) {
    bool local_1 = {};
    bool local_2 = {};
    bool local_3 = {};
    if (!((i_2[a_1] == 0))) {
        metal::int4 _e11 = u.dims;
        local_1 = i_2[a_1] == _e11.xyz[a_1];
    } else {
        local_1 = true;
    }
    bool _e16 = local_1;
    if (_e16) {
        if (!((a_1 < 2))) {
            local_2 = i_2.z > 0;
        } else {
            local_2 = true;
        }
        bool _e26 = local_2;
        if (!(_e26)) {
            float _e32 = u.hole;
            local_3 = _e32 <= 0.0;
        } else {
            local_3 = true;
        }
        bool _e36 = local_3;
        if (_e36) {
            return metal::float2(0.0);
        }
        metal::float3 _e39 = at(i_2, u);
        metal::float3 _e44 = hh(u);
        metal::float3 p_2 = _e39 - ((metal::float3(0.0, 0.0, 1.0) * _e44) * 0.5);
        float _e51 = u.hole;
        metal::float4 _e55 = u.B;
        metal::float3 _e60 = hh(u);
        float _e69 = sdw(p_2.xy, u);
        metal::float3 _e70 = hh(u);
        float _e79 = sdb(p_2, u);
        metal::float3 _e80 = hh(u);
        return metal::float2(metal::clamp(0.5 + ((_e51 - metal::length(p_2.xy - _e55.xy)) / _e60.x), 0.0, 1.0) * metal::clamp(0.5 - (_e69 / _e70.x), 0.0, 1.0), metal::clamp(0.5 - (_e79 / _e80.x), 0.0, 1.0));
    }
    metal::float3 _e89 = at(i_2, u);
    metal::float3 _e93 = hh(u);
    metal::float3 p_3 = _e89 - ((static_cast<metal::float3>(D.inner[a_1]) * _e93) * 0.5);
    metal::float3 _e98 = hh(u);
    float h = _e98.x;
    float _e101 = sdw(p_3.xy, u);
    float _e108 = sdb(p_3, u);
    return metal::float2(metal::clamp(0.5 - (_e101 / h), 0.0, 1.0), metal::clamp(0.5 - (_e108 / h), 0.0, 1.0));
}

struct f_thick_mainInput {
};
[[max_total_threads_per_threadgroup(64)]] kernel void f_thick_main(
  metal::uint3 id [[thread_position_in_grid]]
, constant U& u [[buffer(0)]]
, metal::texture3d<float, metal::access::sample> X [[texture(1)]]
, metal::texture3d<float, metal::access::sample> B0_ [[texture(2)]]
, metal::texture3d<float, metal::access::write> o [[texture(3)]]
) {
    metal::float3 s = {};
    int a = 0;
    int n = {};
    metal::float3 y = {};
    metal::int3 i_3 = static_cast<metal::int3>(id);
    metal::float3 _e2 = hh(u);
    metal::float3 _e3 = at(i_3, u);
    metal::float4 b = B0_.read(metal::uint3(i_3), 0);
    metal::float4 _e9 = X.read(metal::uint3(i_3), 0);
    metal::float3 x = _e9.xyz;
    float _e13 = u.dt;
    float _e16 = u.nu;
    float _e19 = u.G;
    float _e22 = u.dt;
    metal::float3 k = metal::float3((_e13 * (_e16 + (_e19 * _e22))) * 121.0) / (_e2 * _e2);
    s = b.xyz;
    uint2 loop_bound = uint2(4294967295u);
    bool loop_init = true;
    while(true) {
        if (metal::all(loop_bound == uint2(0u))) { break; }
        loop_bound -= uint2(loop_bound.y == 0u, 1u);
        if (!loop_init) {
            int _e69 = a;
            a = as_type<int>(as_type<uint>(_e69) + as_type<uint>(1));
        }
        loop_init = false;
        int _e35 = a;
        if (_e35 < 3) {
        } else {
            break;
        }
        {
            n = -1;
            uint2 loop_bound_1 = uint2(4294967295u);
            bool loop_init_1 = true;
            while(true) {
                if (metal::all(loop_bound_1 == uint2(0u))) { break; }
                loop_bound_1 -= uint2(loop_bound_1.y == 0u, 1u);
                if (!loop_init_1) {
                    int _e65 = n;
                    n = as_type<int>(as_type<uint>(_e65) + as_type<uint>(2));
                }
                loop_init_1 = false;
                int _e40 = n;
                if (_e40 < 2) {
                } else {
                    break;
                }
                {
                    int _e44 = a;
                    int _e46 = n;
                    metal::int3 j = as_type<metal::int3>(as_type<metal::uint3>(i_3) + as_type<metal::uint3>(as_type<metal::int3>(as_type<metal::uint3>(D.inner[_e44]) * as_type<uint>(_e46))));
                    float _e51 = u.slip;
                    y = x * _e51;
                    bool _e54 = inn(j, u);
                    if (_e54) {
                        metal::float4 _e57 = X.read(metal::uint3(j), 0);
                        y = _e57.xyz;
                    }
                    metal::float3 _e59 = s;
                    int _e60 = a;
                    metal::float3 _e62 = y;
                    s = _e59 + (k[_e60] * _e62);
                }
            }
        }
    }
    metal::float3 _e72 = s;
    float _e86 = u.p1_;
    o.write(metal::float4(metal::mix(x, _e72 / metal::float3(1.0 + (2.0 * ((k.x + k.y) + k.z))), _e86), b.w), metal::uint3(i_3));
    return;
}

}

// ===== f_gather =====
namespace n_f_gather {


struct _mslBufferSizes {
    uint size2;
    uint size3;
    uint size4;
};

struct type_3 {
    metal::float4 inner[4];
};
struct U {
    metal::packed_float3 lo;
    float dt;
    metal::packed_float3 size;
    float k;
    metal::float4 B;
    metal::packed_float3 V;
    float hole;
    float nu;
    float G;
    float lam;
    float yi;
    float slip;
    float fade;
    float warm;
    float cap;
    float mac;
    float p0_;
    float p1_;
    float p2_;
    type_3 fp;
    type_3 fv;
    type_3 hp;
    type_3 hn;
    metal::int4 dims;
};
struct type_6 {
    metal::int3 inner[3];
};
typedef float type_12[1];
typedef metal::float4 type_13[1];
constant type_6 D = type_6 {{metal::int3(1, 0, 0), metal::int3(0, 1, 0), metal::int3(0, 0, 1)}};

metal::float3 hh(
    constant U& u
) {
    metal::float3 _e2 = u.size;
    metal::int4 _e5 = u.dims;
    return _e2 / static_cast<metal::float3>(_e5.xyz);
}

metal::float3 at(
    metal::int3 i,
    constant U& u
) {
    metal::float3 _e3 = u.lo;
    metal::float3 _e8 = hh(u);
    return _e3 + ((static_cast<metal::float3>(i) + metal::float3(0.5)) * _e8);
}

float sdw(
    metal::float2 p,
    constant U& u
) {
    metal::float3 _e3 = u.size;
    metal::float2 c = _e3.xy * 0.5;
    metal::float3 _e9 = u.lo;
    float _e17 = u.k;
    metal::float2 a_2 = (metal::abs((p - _e9.xy) - c) - c) + metal::float2(_e17);
    float _e32 = u.k;
    return (metal::length(metal::max(a_2, metal::float2(0.0))) + metal::min(metal::max(a_2.x, a_2.y), 0.0)) - _e32;
}

float sdb(
    metal::float3 p_1,
    constant U& u
) {
    metal::float4 _e3 = u.B;
    float _e10 = u.B.w;
    return metal::length(p_1 - _e3.xyz) - _e10;
}

bool inn(
    metal::int3 i_1,
    constant U& u
) {
    bool local = {};
    if (metal::all(i_1 >= metal::int3(0))) {
        metal::int4 _e9 = u.dims;
        local = metal::all(i_1 < _e9.xyz);
    } else {
        local = false;
    }
    bool _e14 = local;
    return _e14;
}

metal::float3 keep(
    metal::float3 q0_,
    constant U& u
) {
    metal::float3 q = {};
    metal::float3 _e1 = hh(u);
    metal::float3 m = _e1 * 0.5;
    metal::float3 _e6 = u.lo;
    metal::float3 _e10 = u.lo;
    metal::float3 _e13 = u.size;
    q = metal::clamp(q0_, _e6 + m, (_e10 + _e13) - m);
    metal::float3 _e18 = q;
    float _e20 = sdw(_e18.xy, u);
    float s = _e20 + m.x;
    if (s > 0.0) {
        metal::float2 e = metal::float2(1.0, 0.0);
        metal::float3 _e28 = q;
        float _e31 = sdw(_e28.xy + e, u);
        metal::float3 _e32 = q;
        float _e35 = sdw(_e32.xy - e, u);
        metal::float3 _e37 = q;
        float _e41 = sdw(_e37.xy + e.yx, u);
        metal::float3 _e42 = q;
        float _e46 = sdw(_e42.xy - e.yx, u);
        metal::float2 g = metal::float2(_e31 - _e35, _e41 - _e46);
        metal::float3 _e49 = q;
        float _e56 = q.z;
        q = metal::float3(_e49.xy - ((g * 0.5) * s), _e56);
    }
    metal::float3 _e58 = q;
    return _e58;
}

metal::float4 tame(
    metal::float4 v,
    constant U& u
) {
    metal::bool4 bad = (as_type<metal::uint4>(v) & metal::uint4(2139095040u)) == metal::uint4(2139095040u);
    metal::float4 w = metal::select(v, metal::float4(0.0), bad);
    float _e14 = u.cap;
    return metal::float4(w.xyz * metal::min(1.0, _e14 / metal::max(metal::length(w.xyz), 1.0)), metal::clamp(w.w, 0.0, 1.25));
}

metal::float2 face(
    metal::int3 i_2,
    int a_1,
    constant U& u
) {
    bool local_1 = {};
    bool local_2 = {};
    bool local_3 = {};
    if (!((i_2[a_1] == 0))) {
        metal::int4 _e11 = u.dims;
        local_1 = i_2[a_1] == _e11.xyz[a_1];
    } else {
        local_1 = true;
    }
    bool _e16 = local_1;
    if (_e16) {
        if (!((a_1 < 2))) {
            local_2 = i_2.z > 0;
        } else {
            local_2 = true;
        }
        bool _e26 = local_2;
        if (!(_e26)) {
            float _e32 = u.hole;
            local_3 = _e32 <= 0.0;
        } else {
            local_3 = true;
        }
        bool _e36 = local_3;
        if (_e36) {
            return metal::float2(0.0);
        }
        metal::float3 _e39 = at(i_2, u);
        metal::float3 _e44 = hh(u);
        metal::float3 p_2 = _e39 - ((metal::float3(0.0, 0.0, 1.0) * _e44) * 0.5);
        float _e51 = u.hole;
        metal::float4 _e55 = u.B;
        metal::float3 _e60 = hh(u);
        float _e69 = sdw(p_2.xy, u);
        metal::float3 _e70 = hh(u);
        float _e79 = sdb(p_2, u);
        metal::float3 _e80 = hh(u);
        return metal::float2(metal::clamp(0.5 + ((_e51 - metal::length(p_2.xy - _e55.xy)) / _e60.x), 0.0, 1.0) * metal::clamp(0.5 - (_e69 / _e70.x), 0.0, 1.0), metal::clamp(0.5 - (_e79 / _e80.x), 0.0, 1.0));
    }
    metal::float3 _e89 = at(i_2, u);
    metal::float3 _e93 = hh(u);
    metal::float3 p_3 = _e89 - ((static_cast<metal::float3>(D.inner[a_1]) * _e93) * 0.5);
    metal::float3 _e98 = hh(u);
    float h = _e98.x;
    float _e101 = sdw(p_3.xy, u);
    float _e108 = sdb(p_3, u);
    return metal::float2(metal::clamp(0.5 - (_e101 / h), 0.0, 1.0), metal::clamp(0.5 - (_e108 / h), 0.0, 1.0));
}

struct f_gather_mainInput {
};
[[max_total_threads_per_threadgroup(64)]] kernel void f_gather_main(
  metal::uint3 id [[thread_position_in_grid]]
, constant U& u [[buffer(0)]]
, metal::texture3d<float, metal::access::sample> X [[texture(1)]]
, device type_12& P [[buffer(2)]]
, device type_12& R [[buffer(3)]]
, device type_13& W [[buffer(4)]]
) {
    metal::float3 lo = metal::float3(0.0);
    float dg = 0.0;
    float d = 0.0;
    int a = 0;
    int n = {};
    float y = {};
    metal::int3 i_3 = static_cast<metal::int3>(id);
    metal::float3 _e2 = hh(u);
    metal::float3 _e3 = at(i_3, u);
    bool _e4 = inn(i_3, u);
    if (!(_e4)) {
        return;
    }
    int _e10 = u.dims.x;
    int _e15 = u.dims.y;
    int c_1 = as_type<int>(as_type<uint>(i_3.x) + as_type<uint>(as_type<int>(as_type<uint>(_e10) * as_type<uint>(as_type<int>(as_type<uint>(i_3.y) + as_type<uint>(as_type<int>(as_type<uint>(_e15) * as_type<uint>(i_3.z))))))));
    metal::float4 _e23 = X.read(metal::uint3(i_3), 0);
    metal::float3 x = _e23.xyz;
    uint2 loop_bound = uint2(4294967295u);
    bool loop_init = true;
    while(true) {
        if (metal::all(loop_bound == uint2(0u))) { break; }
        loop_bound -= uint2(loop_bound.y == 0u, 1u);
        if (!loop_init) {
            int _e119 = a;
            a = as_type<int>(as_type<uint>(_e119) + as_type<uint>(1));
        }
        loop_init = false;
        int _e34 = a;
        if (_e34 < 3) {
        } else {
            break;
        }
        {
            n = 0;
            uint2 loop_bound_1 = uint2(4294967295u);
            bool loop_init_1 = true;
            while(true) {
                if (metal::all(loop_bound_1 == uint2(0u))) { break; }
                loop_bound_1 -= uint2(loop_bound_1.y == 0u, 1u);
                if (!loop_init_1) {
                    int _e116 = n;
                    n = as_type<int>(as_type<uint>(_e116) + as_type<uint>(1));
                }
                loop_init_1 = false;
                int _e39 = n;
                if (_e39 < 2) {
                } else {
                    break;
                }
                {
                    int _e43 = a;
                    int _e45 = n;
                    int _e48 = a;
                    metal::float2 _e49 = face(as_type<metal::int3>(as_type<metal::uint3>(i_3) + as_type<metal::uint3>(as_type<metal::int3>(as_type<metal::uint3>(D.inner[_e43]) * as_type<uint>(_e45)))), _e48, u);
                    int _e51 = a;
                    int _e53 = n;
                    metal::int3 j = as_type<metal::int3>(as_type<metal::uint3>(i_3) + as_type<metal::uint3>(as_type<metal::int3>(as_type<metal::uint3>(D.inner[_e51]) * as_type<uint>(as_type<int>(as_type<uint>(as_type<int>(as_type<uint>(2) * as_type<uint>(_e53))) - as_type<uint>(1))))));
                    int _e60 = a;
                    y = x[_e60];
                    bool _e63 = inn(j, u);
                    if (_e63) {
                        float _e64 = y;
                        metal::float4 _e67 = X.read(metal::uint3(j), 0);
                        int _e68 = a;
                        y = (_e64 + _e67[_e68]) * 0.5;
                    }
                    float A = _e49.x * (1.0 - _e49.y);
                    int _e78 = a;
                    int _e80 = a;
                    float g_1 = A / (_e2[_e78] * _e2[_e80]);
                    float _e84 = dg;
                    dg = _e84 + g_1;
                    int _e86 = n;
                    if (_e86 == 0) {
                        int _e89 = a;
                        lo[_e89] = g_1;
                    }
                    float _e91 = d;
                    int _e92 = n;
                    float _e98 = y;
                    int _e105 = a;
                    float _e107 = u.V[_e105];
                    int _e111 = a;
                    d = _e91 + ((static_cast<float>(as_type<int>(as_type<uint>(as_type<int>(as_type<uint>(2) * as_type<uint>(_e92))) - as_type<uint>(1))) * ((A * _e98) + ((_e49.x * _e49.y) * _e107))) / _e2[_e111]);
                }
            }
        }
    }
    float _e121 = dg;
    bool ok = ((_e121 * _e2.x) * _e2.x) > 0.02;
    metal::float3 _e130 = lo;
    float _e131 = dg;
    W[c_1] = metal::float4(_e130, ok ? (1.0 / metal::max(_e131, 0.000000001)) : 0.0);
    float _e141 = d;
    R[c_1] = ok ? _e141 : 0.0;
    float _e148 = P[c_1];
    float _e151 = u.warm;
    P[c_1] = ok ? (_e148 * _e151) : 0.0;
    return;
}

}

// ===== f_free =====
namespace n_f_free {


struct _mslBufferSizes {
    uint size2;
};

struct type_3 {
    metal::float4 inner[4];
};
struct U {
    metal::packed_float3 lo;
    float dt;
    metal::packed_float3 size;
    float k;
    metal::float4 B;
    metal::packed_float3 V;
    float hole;
    float nu;
    float G;
    float lam;
    float yi;
    float slip;
    float fade;
    float warm;
    float cap;
    float mac;
    float p0_;
    float p1_;
    float p2_;
    type_3 fp;
    type_3 fv;
    type_3 hp;
    type_3 hn;
    metal::int4 dims;
};
struct type_6 {
    metal::int3 inner[3];
};
typedef float type_12[1];
constant type_6 D = type_6 {{metal::int3(1, 0, 0), metal::int3(0, 1, 0), metal::int3(0, 0, 1)}};

metal::float3 hh(
    constant U& u
) {
    metal::float3 _e2 = u.size;
    metal::int4 _e5 = u.dims;
    return _e2 / static_cast<metal::float3>(_e5.xyz);
}

metal::float3 at(
    metal::int3 i,
    constant U& u
) {
    metal::float3 _e3 = u.lo;
    metal::float3 _e8 = hh(u);
    return _e3 + ((static_cast<metal::float3>(i) + metal::float3(0.5)) * _e8);
}

float sdw(
    metal::float2 p,
    constant U& u
) {
    metal::float3 _e3 = u.size;
    metal::float2 c = _e3.xy * 0.5;
    metal::float3 _e9 = u.lo;
    float _e17 = u.k;
    metal::float2 a_2 = (metal::abs((p - _e9.xy) - c) - c) + metal::float2(_e17);
    float _e32 = u.k;
    return (metal::length(metal::max(a_2, metal::float2(0.0))) + metal::min(metal::max(a_2.x, a_2.y), 0.0)) - _e32;
}

float sdb(
    metal::float3 p_1,
    constant U& u
) {
    metal::float4 _e3 = u.B;
    float _e10 = u.B.w;
    return metal::length(p_1 - _e3.xyz) - _e10;
}

bool inn(
    metal::int3 i_1,
    constant U& u
) {
    bool local = {};
    if (metal::all(i_1 >= metal::int3(0))) {
        metal::int4 _e9 = u.dims;
        local = metal::all(i_1 < _e9.xyz);
    } else {
        local = false;
    }
    bool _e14 = local;
    return _e14;
}

metal::float3 keep(
    metal::float3 q0_,
    constant U& u
) {
    metal::float3 q_1 = {};
    metal::float3 _e1 = hh(u);
    metal::float3 m = _e1 * 0.5;
    metal::float3 _e6 = u.lo;
    metal::float3 _e10 = u.lo;
    metal::float3 _e13 = u.size;
    q_1 = metal::clamp(q0_, _e6 + m, (_e10 + _e13) - m);
    metal::float3 _e18 = q_1;
    float _e20 = sdw(_e18.xy, u);
    float s = _e20 + m.x;
    if (s > 0.0) {
        metal::float2 e = metal::float2(1.0, 0.0);
        metal::float3 _e28 = q_1;
        float _e31 = sdw(_e28.xy + e, u);
        metal::float3 _e32 = q_1;
        float _e35 = sdw(_e32.xy - e, u);
        metal::float3 _e37 = q_1;
        float _e41 = sdw(_e37.xy + e.yx, u);
        metal::float3 _e42 = q_1;
        float _e46 = sdw(_e42.xy - e.yx, u);
        metal::float2 g = metal::float2(_e31 - _e35, _e41 - _e46);
        metal::float3 _e49 = q_1;
        float _e56 = q_1.z;
        q_1 = metal::float3(_e49.xy - ((g * 0.5) * s), _e56);
    }
    metal::float3 _e58 = q_1;
    return _e58;
}

metal::float4 tame(
    metal::float4 v_1,
    constant U& u
) {
    metal::bool4 bad = (as_type<metal::uint4>(v_1) & metal::uint4(2139095040u)) == metal::uint4(2139095040u);
    metal::float4 w = metal::select(v_1, metal::float4(0.0), bad);
    float _e14 = u.cap;
    return metal::float4(w.xyz * metal::min(1.0, _e14 / metal::max(metal::length(w.xyz), 1.0)), metal::clamp(w.w, 0.0, 1.25));
}

metal::float2 face(
    metal::int3 i_2,
    int a_1,
    constant U& u
) {
    bool local_1 = {};
    bool local_2 = {};
    bool local_3 = {};
    if (!((i_2[a_1] == 0))) {
        metal::int4 _e11 = u.dims;
        local_1 = i_2[a_1] == _e11.xyz[a_1];
    } else {
        local_1 = true;
    }
    bool _e16 = local_1;
    if (_e16) {
        if (!((a_1 < 2))) {
            local_2 = i_2.z > 0;
        } else {
            local_2 = true;
        }
        bool _e26 = local_2;
        if (!(_e26)) {
            float _e32 = u.hole;
            local_3 = _e32 <= 0.0;
        } else {
            local_3 = true;
        }
        bool _e36 = local_3;
        if (_e36) {
            return metal::float2(0.0);
        }
        metal::float3 _e39 = at(i_2, u);
        metal::float3 _e44 = hh(u);
        metal::float3 p_2 = _e39 - ((metal::float3(0.0, 0.0, 1.0) * _e44) * 0.5);
        float _e51 = u.hole;
        metal::float4 _e55 = u.B;
        metal::float3 _e60 = hh(u);
        float _e69 = sdw(p_2.xy, u);
        metal::float3 _e70 = hh(u);
        float _e79 = sdb(p_2, u);
        metal::float3 _e80 = hh(u);
        return metal::float2(metal::clamp(0.5 + ((_e51 - metal::length(p_2.xy - _e55.xy)) / _e60.x), 0.0, 1.0) * metal::clamp(0.5 - (_e69 / _e70.x), 0.0, 1.0), metal::clamp(0.5 - (_e79 / _e80.x), 0.0, 1.0));
    }
    metal::float3 _e89 = at(i_2, u);
    metal::float3 _e93 = hh(u);
    metal::float3 p_3 = _e89 - ((static_cast<metal::float3>(D.inner[a_1]) * _e93) * 0.5);
    metal::float3 _e98 = hh(u);
    float h = _e98.x;
    float _e101 = sdw(p_3.xy, u);
    float _e108 = sdb(p_3, u);
    return metal::float2(metal::clamp(0.5 - (_e101 / h), 0.0, 1.0), metal::clamp(0.5 - (_e108 / h), 0.0, 1.0));
}

float pr(
    metal::int3 i_3,
    constant U& u,
    device type_12 const& P
) {
    int _e6 = u.dims.x;
    int _e11 = u.dims.y;
    float _e18 = P[as_type<int>(as_type<uint>(i_3.x) + as_type<uint>(as_type<int>(as_type<uint>(_e6) * as_type<uint>(as_type<int>(as_type<uint>(i_3.y) + as_type<uint>(as_type<int>(as_type<uint>(_e11) * as_type<uint>(i_3.z))))))))];
    return _e18;
}

struct f_free_mainInput {
};
[[max_total_threads_per_threadgroup(64)]] kernel void f_free_main(
  metal::uint3 id [[thread_position_in_grid]]
, constant U& u [[buffer(0)]]
, metal::texture3d<float, metal::access::sample> X [[texture(1)]]
, device type_12 const& P [[buffer(2)]]
, metal::texture3d<float, metal::access::write> o [[texture(3)]]
) {
    metal::float3 v = {};
    int a = 0;
    int n = {};
    float y = {};
    float q = {};
    metal::float4 r = {};
    metal::int3 i_4 = static_cast<metal::int3>(id);
    metal::float3 _e2 = hh(u);
    metal::float3 _e3 = at(i_4, u);
    bool _e4 = inn(i_4, u);
    if (!(_e4)) {
        return;
    }
    metal::float4 x = X.read(metal::uint3(i_4), 0);
    v = x.xyz;
    float _e11 = pr(i_4, u, P);
    uint2 loop_bound = uint2(4294967295u);
    bool loop_init = true;
    while(true) {
        if (metal::all(loop_bound == uint2(0u))) { break; }
        loop_bound -= uint2(loop_bound.y == 0u, 1u);
        if (!loop_init) {
            int _e101 = a;
            a = as_type<int>(as_type<uint>(_e101) + as_type<uint>(1));
        }
        loop_init = false;
        int _e14 = a;
        if (_e14 < 3) {
        } else {
            break;
        }
        {
            n = 0;
            uint2 loop_bound_1 = uint2(4294967295u);
            bool loop_init_1 = true;
            while(true) {
                if (metal::all(loop_bound_1 == uint2(0u))) { break; }
                loop_bound_1 -= uint2(loop_bound_1.y == 0u, 1u);
                if (!loop_init_1) {
                    int _e98 = n;
                    n = as_type<int>(as_type<uint>(_e98) + as_type<uint>(1));
                }
                loop_init_1 = false;
                int _e19 = n;
                if (_e19 < 2) {
                } else {
                    break;
                }
                {
                    int _e23 = a;
                    int _e25 = n;
                    int _e28 = a;
                    metal::float2 _e29 = face(as_type<metal::int3>(as_type<metal::uint3>(i_4) + as_type<metal::uint3>(as_type<metal::int3>(as_type<metal::uint3>(D.inner[_e23]) * as_type<uint>(_e25)))), _e28, u);
                    int _e31 = a;
                    int _e33 = n;
                    metal::int3 j = as_type<metal::int3>(as_type<metal::uint3>(i_4) + as_type<metal::uint3>(as_type<metal::int3>(as_type<metal::uint3>(D.inner[_e31]) * as_type<uint>(as_type<int>(as_type<uint>(as_type<int>(as_type<uint>(2) * as_type<uint>(_e33))) - as_type<uint>(1))))));
                    int _e40 = a;
                    y = x[_e40];
                    q = 0.0;
                    bool _e45 = inn(j, u);
                    if (_e45) {
                        float _e46 = y;
                        metal::float4 _e49 = X.read(metal::uint3(j), 0);
                        int _e50 = a;
                        y = (_e46 + _e49[_e50]) * 0.5;
                        float _e55 = pr(j, u, P);
                        q = _e55;
                    }
                    float _e56 = q;
                    int _e58 = n;
                    int _e65 = a;
                    float g_1 = ((_e56 - _e11) * static_cast<float>(as_type<int>(as_type<uint>(as_type<int>(as_type<uint>(2) * as_type<uint>(_e58))) - as_type<uint>(1)))) / _e2[_e65];
                    float A = _e29.x * (1.0 - _e29.y);
                    int _e73 = a;
                    float _e75 = v[_e73];
                    int _e78 = a;
                    float _e80 = u.V[_e78];
                    float _e87 = y;
                    v[_e73] = _e75 + (0.5 * metal::mix((_e80 * metal::step(0.001, _e29.x * _e29.y)) - _e87, -(g_1), metal::smoothstep(0.0, 0.4, A)));
                }
            }
        }
    }
    metal::float3 _e103 = v;
    r = metal::float4(_e103, x.w);
    float _e108 = sdw(_e3.xy, u);
    if (_e108 > (_e2.x * 0.5)) {
        r = metal::float4(0.0);
    }
    metal::float4 _e116 = r;
    metal::float4 _e117 = tame(_e116, u);
    o.write(_e117, metal::uint3(i_4));
    return;
}

}

// ===== f_middle =====
namespace n_f_middle {


struct type_3 {
    metal::float4 inner[4];
};
struct U {
    metal::packed_float3 lo;
    float dt;
    metal::packed_float3 size;
    float k;
    metal::float4 B;
    metal::packed_float3 V;
    float hole;
    float nu;
    float G;
    float lam;
    float yi;
    float slip;
    float fade;
    float warm;
    float cap;
    float mac;
    float p0_;
    float p1_;
    float p2_;
    type_3 fp;
    type_3 fv;
    type_3 hp;
    type_3 hn;
    metal::int4 dims;
};
struct type_6 {
    metal::int3 inner[3];
};
constant type_6 D = type_6 {{metal::int3(1, 0, 0), metal::int3(0, 1, 0), metal::int3(0, 0, 1)}};

metal::float3 hh(
    constant U& u
) {
    metal::float3 _e2 = u.size;
    metal::int4 _e5 = u.dims;
    return _e2 / static_cast<metal::float3>(_e5.xyz);
}

metal::float3 at(
    metal::int3 i,
    constant U& u
) {
    metal::float3 _e3 = u.lo;
    metal::float3 _e8 = hh(u);
    return _e3 + ((static_cast<metal::float3>(i) + metal::float3(0.5)) * _e8);
}

float sdw(
    metal::float2 p,
    constant U& u
) {
    metal::float3 _e3 = u.size;
    metal::float2 c = _e3.xy * 0.5;
    metal::float3 _e9 = u.lo;
    float _e17 = u.k;
    metal::float2 a_1 = (metal::abs((p - _e9.xy) - c) - c) + metal::float2(_e17);
    float _e32 = u.k;
    return (metal::length(metal::max(a_1, metal::float2(0.0))) + metal::min(metal::max(a_1.x, a_1.y), 0.0)) - _e32;
}

float sdb(
    metal::float3 p_1,
    constant U& u
) {
    metal::float4 _e3 = u.B;
    float _e10 = u.B.w;
    return metal::length(p_1 - _e3.xyz) - _e10;
}

bool inn(
    metal::int3 i_1,
    constant U& u
) {
    bool local = {};
    if (metal::all(i_1 >= metal::int3(0))) {
        metal::int4 _e9 = u.dims;
        local = metal::all(i_1 < _e9.xyz);
    } else {
        local = false;
    }
    bool _e14 = local;
    return _e14;
}

metal::float3 keep(
    metal::float3 q0_,
    constant U& u
) {
    metal::float3 q = {};
    metal::float3 _e1 = hh(u);
    metal::float3 m = _e1 * 0.5;
    metal::float3 _e6 = u.lo;
    metal::float3 _e10 = u.lo;
    metal::float3 _e13 = u.size;
    q = metal::clamp(q0_, _e6 + m, (_e10 + _e13) - m);
    metal::float3 _e18 = q;
    float _e20 = sdw(_e18.xy, u);
    float s = _e20 + m.x;
    if (s > 0.0) {
        metal::float2 e = metal::float2(1.0, 0.0);
        metal::float3 _e28 = q;
        float _e31 = sdw(_e28.xy + e, u);
        metal::float3 _e32 = q;
        float _e35 = sdw(_e32.xy - e, u);
        metal::float3 _e37 = q;
        float _e41 = sdw(_e37.xy + e.yx, u);
        metal::float3 _e42 = q;
        float _e46 = sdw(_e42.xy - e.yx, u);
        metal::float2 g = metal::float2(_e31 - _e35, _e41 - _e46);
        metal::float3 _e49 = q;
        float _e56 = q.z;
        q = metal::float3(_e49.xy - ((g * 0.5) * s), _e56);
    }
    metal::float3 _e58 = q;
    return _e58;
}

metal::float4 tame(
    metal::float4 v,
    constant U& u
) {
    metal::bool4 bad = (as_type<metal::uint4>(v) & metal::uint4(2139095040u)) == metal::uint4(2139095040u);
    metal::float4 w = metal::select(v, metal::float4(0.0), bad);
    float _e14 = u.cap;
    return metal::float4(w.xyz * metal::min(1.0, _e14 / metal::max(metal::length(w.xyz), 1.0)), metal::clamp(w.w, 0.0, 1.25));
}

metal::float2 face(
    metal::int3 i_2,
    int a,
    constant U& u
) {
    bool local_1 = {};
    bool local_2 = {};
    bool local_3 = {};
    if (!((i_2[a] == 0))) {
        metal::int4 _e11 = u.dims;
        local_1 = i_2[a] == _e11.xyz[a];
    } else {
        local_1 = true;
    }
    bool _e16 = local_1;
    if (_e16) {
        if (!((a < 2))) {
            local_2 = i_2.z > 0;
        } else {
            local_2 = true;
        }
        bool _e26 = local_2;
        if (!(_e26)) {
            float _e32 = u.hole;
            local_3 = _e32 <= 0.0;
        } else {
            local_3 = true;
        }
        bool _e36 = local_3;
        if (_e36) {
            return metal::float2(0.0);
        }
        metal::float3 _e39 = at(i_2, u);
        metal::float3 _e44 = hh(u);
        metal::float3 p_2 = _e39 - ((metal::float3(0.0, 0.0, 1.0) * _e44) * 0.5);
        float _e51 = u.hole;
        metal::float4 _e55 = u.B;
        metal::float3 _e60 = hh(u);
        float _e69 = sdw(p_2.xy, u);
        metal::float3 _e70 = hh(u);
        float _e79 = sdb(p_2, u);
        metal::float3 _e80 = hh(u);
        return metal::float2(metal::clamp(0.5 + ((_e51 - metal::length(p_2.xy - _e55.xy)) / _e60.x), 0.0, 1.0) * metal::clamp(0.5 - (_e69 / _e70.x), 0.0, 1.0), metal::clamp(0.5 - (_e79 / _e80.x), 0.0, 1.0));
    }
    metal::float3 _e89 = at(i_2, u);
    metal::float3 _e93 = hh(u);
    metal::float3 p_3 = _e89 - ((static_cast<metal::float3>(D.inner[a]) * _e93) * 0.5);
    metal::float3 _e98 = hh(u);
    float h = _e98.x;
    float _e101 = sdw(p_3.xy, u);
    float _e108 = sdb(p_3, u);
    return metal::float2(metal::clamp(0.5 - (_e101 / h), 0.0, 1.0), metal::clamp(0.5 - (_e108 / h), 0.0, 1.0));
}

struct f_middle_mainInput {
};
[[max_total_threads_per_threadgroup(64)]] kernel void f_middle_main(
  metal::uint3 id [[thread_position_in_grid]]
, constant U& u [[buffer(0)]]
, metal::texture3d<float, metal::access::sample> X [[texture(1)]]
, metal::texture3d<float, metal::access::sample> Y [[texture(2)]]
, metal::texture3d<float, metal::access::write> o [[texture(3)]]
) {
    metal::int3 i_3 = static_cast<metal::int3>(id);
    metal::float3 _e2 = hh(u);
    metal::float3 _e3 = at(i_3, u);
    metal::float4 _e7 = X.read(metal::uint3(i_3), 0);
    metal::float4 _e10 = Y.read(metal::uint3(i_3), 0);
    o.write(metal::mix(_e7, _e10, 0.5), metal::uint3(i_3));
    return;
}

}

// ===== f_smooth =====
namespace n_f_smooth {


struct _mslBufferSizes {
    uint size1;
    uint size2;
    uint size3;
};

struct Lv {
    int nx;
    int ny;
    int nz;
    int of0_;
    int of1_;
    int col;
    int p0_;
    int p1_;
};
typedef float type_2[1];
typedef metal::float4 type_4[1];

int ix(
    metal::int3 i,
    constant Lv& lv
) {
    int _e3 = lv.of0_;
    int _e8 = lv.nx;
    int _e12 = lv.ny;
    return as_type<int>(as_type<uint>(as_type<int>(as_type<uint>(_e3) + as_type<uint>(i.x))) + as_type<uint>(as_type<int>(as_type<uint>(_e8) * as_type<uint>(as_type<int>(as_type<uint>(i.y) + as_type<uint>(as_type<int>(as_type<uint>(_e12) * as_type<uint>(i.z))))))));
}

float nb(
    metal::int3 i_1,
    int c,
    constant Lv& lv,
    device type_2 const& P,
    device type_4 const& W
) {
    float s = 0.0;
    metal::float4 w = W[c];
    if (i_1.x > 0) {
        float _e10 = s;
        float _e16 = P[as_type<int>(as_type<uint>(c) - as_type<uint>(1))];
        s = _e10 + (w.x * _e16);
    }
    if (i_1.y > 0) {
        float _e22 = s;
        int _e27 = lv.nx;
        float _e30 = P[as_type<int>(as_type<uint>(c) - as_type<uint>(_e27))];
        s = _e22 + (w.y * _e30);
    }
    if (i_1.z > 0) {
        float _e36 = s;
        int _e41 = lv.nx;
        int _e44 = lv.ny;
        float _e48 = P[as_type<int>(as_type<uint>(c) - as_type<uint>(as_type<int>(as_type<uint>(_e41) * as_type<uint>(_e44))))];
        s = _e36 + (w.z * _e48);
    }
    int _e56 = lv.nx;
    if (as_type<int>(as_type<uint>(i_1.x) + as_type<uint>(1)) < _e56) {
        float _e58 = s;
        float _e64 = W[as_type<int>(as_type<uint>(c) + as_type<uint>(1))].x;
        float _e69 = P[as_type<int>(as_type<uint>(c) + as_type<uint>(1))];
        s = _e58 + (_e64 * _e69);
    }
    int _e77 = lv.ny;
    if (as_type<int>(as_type<uint>(i_1.y) + as_type<uint>(1)) < _e77) {
        float _e79 = s;
        int _e83 = lv.nx;
        float _e87 = W[as_type<int>(as_type<uint>(c) + as_type<uint>(_e83))].y;
        int _e91 = lv.nx;
        float _e94 = P[as_type<int>(as_type<uint>(c) + as_type<uint>(_e91))];
        s = _e79 + (_e87 * _e94);
    }
    int _e102 = lv.nz;
    if (as_type<int>(as_type<uint>(i_1.z) + as_type<uint>(1)) < _e102) {
        float _e104 = s;
        int _e108 = lv.nx;
        int _e111 = lv.ny;
        float _e116 = W[as_type<int>(as_type<uint>(c) + as_type<uint>(as_type<int>(as_type<uint>(_e108) * as_type<uint>(_e111))))].z;
        int _e120 = lv.nx;
        int _e123 = lv.ny;
        float _e127 = P[as_type<int>(as_type<uint>(c) + as_type<uint>(as_type<int>(as_type<uint>(_e120) * as_type<uint>(_e123))))];
        s = _e104 + (_e116 * _e127);
    }
    float _e130 = s;
    return _e130;
}

struct f_smooth_mainInput {
};
[[max_total_threads_per_threadgroup(64)]] kernel void f_smooth_main(
  metal::uint3 id [[thread_position_in_grid]]
, constant Lv& lv [[buffer(3)]]
, device type_2& P [[buffer(0)]]
, device type_2 const& R [[buffer(1)]]
, device type_4 const& W [[buffer(2)]]
) {
    bool local = {};
    bool local_1 = {};
    metal::int3 j = static_cast<metal::int3>(id);
    int _e10 = lv.col;
    metal::int3 i_2 = metal::int3(as_type<int>(as_type<uint>(as_type<int>(as_type<uint>(2) * as_type<uint>(j.x))) + as_type<uint>(as_type<int>(as_type<uint>(as_type<int>(as_type<uint>(j.y) + as_type<uint>(j.z))) + as_type<uint>(_e10)) & 1)), j.yz);
    int _e20 = lv.nx;
    if (!((i_2.x >= _e20))) {
        int _e28 = lv.ny;
        local = i_2.y >= _e28;
    } else {
        local = true;
    }
    bool _e31 = local;
    if (!(_e31)) {
        int _e38 = lv.nz;
        local_1 = i_2.z >= _e38;
    } else {
        local_1 = true;
    }
    bool _e41 = local_1;
    if (_e41) {
        return;
    }
    int _e42 = ix(i_2, lv);
    float g = W[_e42].w;
    if (g > 0.0) {
        float _e51 = nb(i_2, _e42, lv, P, W);
        float _e54 = R[_e42];
        P[_e42] = (_e51 - _e54) * g;
        return;
    } else {
        return;
    }
}

}

// ===== f_down =====
namespace n_f_down {


struct _mslBufferSizes {
    uint size1;
    uint size2;
    uint size3;
};

struct Lv {
    int nx;
    int ny;
    int nz;
    int of0_;
    int of1_;
    int col;
    int p0_;
    int p1_;
};
typedef float type_2[1];
typedef metal::float4 type_4[1];

int ix(
    metal::int3 i,
    constant Lv& lv
) {
    int _e3 = lv.of0_;
    int _e8 = lv.nx;
    int _e12 = lv.ny;
    return as_type<int>(as_type<uint>(as_type<int>(as_type<uint>(_e3) + as_type<uint>(i.x))) + as_type<uint>(as_type<int>(as_type<uint>(_e8) * as_type<uint>(as_type<int>(as_type<uint>(i.y) + as_type<uint>(as_type<int>(as_type<uint>(_e12) * as_type<uint>(i.z))))))));
}

float nb(
    metal::int3 i_1,
    int c,
    constant Lv& lv,
    device type_2 const& P,
    device type_4 const& W
) {
    float s = 0.0;
    metal::float4 w = W[c];
    if (i_1.x > 0) {
        float _e10 = s;
        float _e16 = P[as_type<int>(as_type<uint>(c) - as_type<uint>(1))];
        s = _e10 + (w.x * _e16);
    }
    if (i_1.y > 0) {
        float _e22 = s;
        int _e27 = lv.nx;
        float _e30 = P[as_type<int>(as_type<uint>(c) - as_type<uint>(_e27))];
        s = _e22 + (w.y * _e30);
    }
    if (i_1.z > 0) {
        float _e36 = s;
        int _e41 = lv.nx;
        int _e44 = lv.ny;
        float _e48 = P[as_type<int>(as_type<uint>(c) - as_type<uint>(as_type<int>(as_type<uint>(_e41) * as_type<uint>(_e44))))];
        s = _e36 + (w.z * _e48);
    }
    int _e56 = lv.nx;
    if (as_type<int>(as_type<uint>(i_1.x) + as_type<uint>(1)) < _e56) {
        float _e58 = s;
        float _e64 = W[as_type<int>(as_type<uint>(c) + as_type<uint>(1))].x;
        float _e69 = P[as_type<int>(as_type<uint>(c) + as_type<uint>(1))];
        s = _e58 + (_e64 * _e69);
    }
    int _e77 = lv.ny;
    if (as_type<int>(as_type<uint>(i_1.y) + as_type<uint>(1)) < _e77) {
        float _e79 = s;
        int _e83 = lv.nx;
        float _e87 = W[as_type<int>(as_type<uint>(c) + as_type<uint>(_e83))].y;
        int _e91 = lv.nx;
        float _e94 = P[as_type<int>(as_type<uint>(c) + as_type<uint>(_e91))];
        s = _e79 + (_e87 * _e94);
    }
    int _e102 = lv.nz;
    if (as_type<int>(as_type<uint>(i_1.z) + as_type<uint>(1)) < _e102) {
        float _e104 = s;
        int _e108 = lv.nx;
        int _e111 = lv.ny;
        float _e116 = W[as_type<int>(as_type<uint>(c) + as_type<uint>(as_type<int>(as_type<uint>(_e108) * as_type<uint>(_e111))))].z;
        int _e120 = lv.nx;
        int _e123 = lv.ny;
        float _e127 = P[as_type<int>(as_type<uint>(c) + as_type<uint>(as_type<int>(as_type<uint>(_e120) * as_type<uint>(_e123))))];
        s = _e104 + (_e116 * _e127);
    }
    float _e130 = s;
    return _e130;
}
metal::int3 naga_div(metal::int3 lhs, metal::int3 rhs) {
    return lhs / metal::select(rhs, 1, (lhs == (-2147483647 - 1) & rhs == -1) | (rhs == 0));
}


struct f_down_mainInput {
};
[[max_total_threads_per_threadgroup(64)]] kernel void f_down_main(
  metal::uint3 id [[thread_position_in_grid]]
, constant Lv& lv [[buffer(3)]]
, device type_2& P [[buffer(0)]]
, device type_2& R [[buffer(1)]]
, device type_4 const& W [[buffer(2)]]
) {
    float r = 0.0;
    int n = 0;
    metal::int3 I = static_cast<metal::int3>(id);
    int _e4 = lv.nx;
    int _e7 = lv.ny;
    int _e10 = lv.nz;
    metal::int3 m = naga_div(metal::int3(_e4, _e7, _e10), metal::int3(2));
    if (metal::any(I >= m)) {
        return;
    }
    uint2 loop_bound = uint2(4294967295u);
    bool loop_init = true;
    while(true) {
        if (metal::all(loop_bound == uint2(0u))) { break; }
        loop_bound -= uint2(loop_bound.y == 0u, 1u);
        if (!loop_init) {
            int _e59 = n;
            n = as_type<int>(as_type<uint>(_e59) + as_type<uint>(1));
        }
        loop_init = false;
        int _e21 = n;
        if (_e21 < 8) {
        } else {
            break;
        }
        {
            int _e26 = n;
            int _e29 = n;
            int _e34 = n;
            metal::int3 i_2 = as_type<metal::int3>(as_type<metal::uint3>(as_type<metal::int3>(as_type<metal::uint3>(I) * as_type<uint>(2))) + as_type<metal::uint3>(metal::int3(_e26 & 1, (_e29 >> 1u) & 1, _e34 >> 2u)));
            int _e39 = ix(i_2, lv);
            float g = W[_e39].w;
            if (g > 0.0) {
                float _e46 = r;
                float _e49 = R[_e39];
                float _e50 = nb(i_2, _e39, lv, P, W);
                float _e54 = P[_e39];
                r = _e46 + ((_e49 - _e50) + (_e54 / g));
            }
        }
    }
    int _e63 = lv.of1_;
    int C = as_type<int>(as_type<uint>(as_type<int>(as_type<uint>(_e63) + as_type<uint>(I.x))) + as_type<uint>(as_type<int>(as_type<uint>(m.x) * as_type<uint>(as_type<int>(as_type<uint>(I.y) + as_type<uint>(as_type<int>(as_type<uint>(m.y) * as_type<uint>(I.z))))))));
    float _e76 = r;
    float _e82 = W[C].w;
    R[C] = (_e82 > 0.0) ? (_e76 * 0.125) : 0.0;
    P[C] = 0.0;
    return;
}

}

// ===== f_sizes =====
namespace n_f_sizes {


struct _mslBufferSizes {
    uint size1;
    uint size2;
    uint size3;
};

struct Lv {
    int nx;
    int ny;
    int nz;
    int of0_;
    int of1_;
    int col;
    int p0_;
    int p1_;
};
typedef float type_2[1];
typedef metal::float4 type_4[1];

int ix(
    metal::int3 i,
    constant Lv& lv
) {
    int _e3 = lv.of0_;
    int _e8 = lv.nx;
    int _e12 = lv.ny;
    return as_type<int>(as_type<uint>(as_type<int>(as_type<uint>(_e3) + as_type<uint>(i.x))) + as_type<uint>(as_type<int>(as_type<uint>(_e8) * as_type<uint>(as_type<int>(as_type<uint>(i.y) + as_type<uint>(as_type<int>(as_type<uint>(_e12) * as_type<uint>(i.z))))))));
}

float nb(
    metal::int3 i_1,
    int c,
    constant Lv& lv,
    device type_2 const& P,
    device type_4 const& W
) {
    float s = 0.0;
    metal::float4 w = W[c];
    if (i_1.x > 0) {
        float _e10 = s;
        float _e16 = P[as_type<int>(as_type<uint>(c) - as_type<uint>(1))];
        s = _e10 + (w.x * _e16);
    }
    if (i_1.y > 0) {
        float _e22 = s;
        int _e27 = lv.nx;
        float _e30 = P[as_type<int>(as_type<uint>(c) - as_type<uint>(_e27))];
        s = _e22 + (w.y * _e30);
    }
    if (i_1.z > 0) {
        float _e36 = s;
        int _e41 = lv.nx;
        int _e44 = lv.ny;
        float _e48 = P[as_type<int>(as_type<uint>(c) - as_type<uint>(as_type<int>(as_type<uint>(_e41) * as_type<uint>(_e44))))];
        s = _e36 + (w.z * _e48);
    }
    int _e56 = lv.nx;
    if (as_type<int>(as_type<uint>(i_1.x) + as_type<uint>(1)) < _e56) {
        float _e58 = s;
        float _e64 = W[as_type<int>(as_type<uint>(c) + as_type<uint>(1))].x;
        float _e69 = P[as_type<int>(as_type<uint>(c) + as_type<uint>(1))];
        s = _e58 + (_e64 * _e69);
    }
    int _e77 = lv.ny;
    if (as_type<int>(as_type<uint>(i_1.y) + as_type<uint>(1)) < _e77) {
        float _e79 = s;
        int _e83 = lv.nx;
        float _e87 = W[as_type<int>(as_type<uint>(c) + as_type<uint>(_e83))].y;
        int _e91 = lv.nx;
        float _e94 = P[as_type<int>(as_type<uint>(c) + as_type<uint>(_e91))];
        s = _e79 + (_e87 * _e94);
    }
    int _e102 = lv.nz;
    if (as_type<int>(as_type<uint>(i_1.z) + as_type<uint>(1)) < _e102) {
        float _e104 = s;
        int _e108 = lv.nx;
        int _e111 = lv.ny;
        float _e116 = W[as_type<int>(as_type<uint>(c) + as_type<uint>(as_type<int>(as_type<uint>(_e108) * as_type<uint>(_e111))))].z;
        int _e120 = lv.nx;
        int _e123 = lv.ny;
        float _e127 = P[as_type<int>(as_type<uint>(c) + as_type<uint>(as_type<int>(as_type<uint>(_e120) * as_type<uint>(_e123))))];
        s = _e104 + (_e116 * _e127);
    }
    float _e130 = s;
    return _e130;
}

float fw(
    metal::int3 i_2,
    int a,
    constant Lv& lv,
    device type_4 const& W
) {
    int _e5 = lv.nx;
    int _e8 = lv.ny;
    int _e11 = lv.nz;
    if (i_2[a] >= metal::int3(_e5, _e8, _e11)[a]) {
        return 0.0;
    }
    int _e17 = ix(i_2, lv);
    float _e20 = W[_e17][a];
    return _e20;
}

int naga_mod(int lhs, int rhs) {
    int divisor = metal::select(rhs, 1, (lhs == (-2147483647 - 1) & rhs == -1) | (rhs == 0));
    return lhs - (lhs / divisor) * divisor;
}

float cf(
    metal::int3 I,
    int a_1,
    constant Lv& lv,
    device type_4 const& W
) {
    float s_1 = 0.0;
    int n = 0;
    metal::int3 o = {};
    uint2 loop_bound = uint2(4294967295u);
    bool loop_init = true;
    while(true) {
        if (metal::all(loop_bound == uint2(0u))) { break; }
        loop_bound -= uint2(loop_bound.y == 0u, 1u);
        if (!loop_init) {
            int _e36 = n;
            n = as_type<int>(as_type<uint>(_e36) + as_type<uint>(1));
        }
        loop_init = false;
        int _e6 = n;
        if (_e6 < 4) {
        } else {
            break;
        }
        {
            o = metal::int3(0);
            int _e17 = n;
            o[naga_mod(as_type<int>(as_type<uint>(a_1) + as_type<uint>(1)), 3)] = _e17 & 1;
            int _e25 = n;
            o[naga_mod(as_type<int>(as_type<uint>(a_1) + as_type<uint>(2)), 3)] = _e25 >> 1u;
            float _e28 = s_1;
            metal::int3 _e31 = o;
            float _e33 = fw(as_type<metal::int3>(as_type<metal::uint3>(as_type<metal::int3>(as_type<metal::uint3>(I) * as_type<uint>(2))) + as_type<metal::uint3>(_e31)), a_1, lv, W);
            s_1 = _e28 + _e33;
        }
    }
    float _e38 = s_1;
    return _e38 / 16.0;
}
metal::int3 naga_div(metal::int3 lhs, metal::int3 rhs) {
    return lhs / metal::select(rhs, 1, (lhs == (-2147483647 - 1) & rhs == -1) | (rhs == 0));
}


struct f_sizes_mainInput {
};
[[max_total_threads_per_threadgroup(64)]] kernel void f_sizes_main(
  metal::uint3 id [[thread_position_in_grid]]
, constant Lv& lv [[buffer(3)]]
, device type_4& W [[buffer(2)]]
) {
    metal::int3 I_1 = static_cast<metal::int3>(id);
    int _e4 = lv.nx;
    int _e7 = lv.ny;
    int _e10 = lv.nz;
    metal::int3 m = naga_div(metal::int3(_e4, _e7, _e10), metal::int3(2));
    if (metal::any(I_1 >= m)) {
        return;
    }
    float _e18 = cf(I_1, 0, lv, W);
    float _e20 = cf(I_1, 1, lv, W);
    float _e22 = cf(I_1, 2, lv, W);
    metal::float3 l = metal::float3(_e18, _e20, _e22);
    float _e35 = cf(as_type<metal::int3>(as_type<metal::uint3>(I_1) + as_type<metal::uint3>(metal::int3(1, 0, 0))), 0, lv, W);
    float _e43 = cf(as_type<metal::int3>(as_type<metal::uint3>(I_1) + as_type<metal::uint3>(metal::int3(0, 1, 0))), 1, lv, W);
    float _e51 = cf(as_type<metal::int3>(as_type<metal::uint3>(I_1) + as_type<metal::uint3>(metal::int3(0, 0, 1))), 2, lv, W);
    float d = ((((l.x + l.y) + l.z) + _e35) + _e43) + _e51;
    int _e56 = lv.of1_;
    W[as_type<int>(as_type<uint>(as_type<int>(as_type<uint>(_e56) + as_type<uint>(I_1.x))) + as_type<uint>(as_type<int>(as_type<uint>(m.x) * as_type<uint>(as_type<int>(as_type<uint>(I_1.y) + as_type<uint>(as_type<int>(as_type<uint>(m.y) * as_type<uint>(I_1.z))))))))] = metal::float4(l, (d > 0.0000001) ? (1.0 / metal::max(d, 0.000000000001)) : 0.0);
    return;
}

}

// ===== f_up =====
namespace n_f_up {


struct _mslBufferSizes {
    uint size1;
    uint size2;
    uint size3;
};

struct Lv {
    int nx;
    int ny;
    int nz;
    int of0_;
    int of1_;
    int col;
    int p0_;
    int p1_;
};
typedef float type_2[1];
typedef metal::float4 type_4[1];

int ix(
    metal::int3 i,
    constant Lv& lv
) {
    int _e3 = lv.of0_;
    int _e8 = lv.nx;
    int _e12 = lv.ny;
    return as_type<int>(as_type<uint>(as_type<int>(as_type<uint>(_e3) + as_type<uint>(i.x))) + as_type<uint>(as_type<int>(as_type<uint>(_e8) * as_type<uint>(as_type<int>(as_type<uint>(i.y) + as_type<uint>(as_type<int>(as_type<uint>(_e12) * as_type<uint>(i.z))))))));
}

float nb(
    metal::int3 i_1,
    int c,
    constant Lv& lv,
    device type_2 const& P,
    device type_4 const& W
) {
    float s_1 = 0.0;
    metal::float4 w = W[c];
    if (i_1.x > 0) {
        float _e10 = s_1;
        float _e16 = P[as_type<int>(as_type<uint>(c) - as_type<uint>(1))];
        s_1 = _e10 + (w.x * _e16);
    }
    if (i_1.y > 0) {
        float _e22 = s_1;
        int _e27 = lv.nx;
        float _e30 = P[as_type<int>(as_type<uint>(c) - as_type<uint>(_e27))];
        s_1 = _e22 + (w.y * _e30);
    }
    if (i_1.z > 0) {
        float _e36 = s_1;
        int _e41 = lv.nx;
        int _e44 = lv.ny;
        float _e48 = P[as_type<int>(as_type<uint>(c) - as_type<uint>(as_type<int>(as_type<uint>(_e41) * as_type<uint>(_e44))))];
        s_1 = _e36 + (w.z * _e48);
    }
    int _e56 = lv.nx;
    if (as_type<int>(as_type<uint>(i_1.x) + as_type<uint>(1)) < _e56) {
        float _e58 = s_1;
        float _e64 = W[as_type<int>(as_type<uint>(c) + as_type<uint>(1))].x;
        float _e69 = P[as_type<int>(as_type<uint>(c) + as_type<uint>(1))];
        s_1 = _e58 + (_e64 * _e69);
    }
    int _e77 = lv.ny;
    if (as_type<int>(as_type<uint>(i_1.y) + as_type<uint>(1)) < _e77) {
        float _e79 = s_1;
        int _e83 = lv.nx;
        float _e87 = W[as_type<int>(as_type<uint>(c) + as_type<uint>(_e83))].y;
        int _e91 = lv.nx;
        float _e94 = P[as_type<int>(as_type<uint>(c) + as_type<uint>(_e91))];
        s_1 = _e79 + (_e87 * _e94);
    }
    int _e102 = lv.nz;
    if (as_type<int>(as_type<uint>(i_1.z) + as_type<uint>(1)) < _e102) {
        float _e104 = s_1;
        int _e108 = lv.nx;
        int _e111 = lv.ny;
        float _e116 = W[as_type<int>(as_type<uint>(c) + as_type<uint>(as_type<int>(as_type<uint>(_e108) * as_type<uint>(_e111))))].z;
        int _e120 = lv.nx;
        int _e123 = lv.ny;
        float _e127 = P[as_type<int>(as_type<uint>(c) + as_type<uint>(as_type<int>(as_type<uint>(_e120) * as_type<uint>(_e123))))];
        s_1 = _e104 + (_e116 * _e127);
    }
    float _e130 = s_1;
    return _e130;
}
metal::int3 naga_div(metal::int3 lhs, metal::int3 rhs) {
    return lhs / metal::select(rhs, 1, (lhs == (-2147483647 - 1) & rhs == -1) | (rhs == 0));
}


struct f_up_mainInput {
};
[[max_total_threads_per_threadgroup(64)]] kernel void f_up_main(
  metal::uint3 id [[thread_position_in_grid]]
, constant Lv& lv [[buffer(3)]]
, device type_2& P [[buffer(0)]]
, device type_4 const& W [[buffer(2)]]
) {
    bool local = {};
    bool local_1 = {};
    float s = 0.0;
    float t = 0.0;
    int n = 0;
    metal::int3 i_2 = static_cast<metal::int3>(id);
    int _e5 = lv.nx;
    if (!((i_2.x >= _e5))) {
        int _e13 = lv.ny;
        local = i_2.y >= _e13;
    } else {
        local = true;
    }
    bool _e16 = local;
    if (!(_e16)) {
        int _e23 = lv.nz;
        local_1 = i_2.z >= _e23;
    } else {
        local_1 = true;
    }
    bool _e26 = local_1;
    if (_e26) {
        return;
    }
    int _e27 = ix(i_2, lv);
    float _e31 = W[_e27].w;
    if (_e31 <= 0.0) {
        return;
    }
    int _e36 = lv.nx;
    int _e39 = lv.ny;
    int _e42 = lv.nz;
    metal::int3 m = naga_div(metal::int3(_e36, _e39, _e42), metal::int3(2));
    metal::int3 a = naga_div(i_2, metal::int3(2));
    metal::int3 b = metal::clamp(as_type<metal::int3>(as_type<metal::uint3>(as_type<metal::int3>(as_type<metal::uint3>(a) + as_type<metal::uint3>(as_type<metal::int3>(as_type<metal::uint3>(i_2 & metal::int3(1)) * as_type<uint>(2))))) - as_type<metal::uint3>(metal::int3(1))), metal::int3(0), as_type<metal::int3>(as_type<metal::uint3>(m) - as_type<metal::uint3>(metal::int3(1))));
    uint2 loop_bound = uint2(4294967295u);
    bool loop_init = true;
    while(true) {
        if (metal::all(loop_bound == uint2(0u))) { break; }
        loop_bound -= uint2(loop_bound.y == 0u, 1u);
        if (!loop_init) {
            int _e138 = n;
            n = as_type<int>(as_type<uint>(_e138) + as_type<uint>(1));
        }
        loop_init = false;
        int _e71 = n;
        if (_e71 < 8) {
        } else {
            break;
        }
        {
            int _e74 = n;
            int _e77 = n;
            int _e82 = n;
            metal::int3 o = metal::int3(_e74 & 1, (_e77 >> 1u) & 1, _e82 >> 2u);
            metal::int3 q = metal::select(a, b, o == metal::int3(1));
            int _e92 = lv.of1_;
            int C = as_type<int>(as_type<uint>(as_type<int>(as_type<uint>(_e92) + as_type<uint>(q.x))) + as_type<uint>(as_type<int>(as_type<uint>(m.x) * as_type<uint>(as_type<int>(as_type<uint>(q.y) + as_type<uint>(as_type<int>(as_type<uint>(m.y) * as_type<uint>(q.z))))))));
            float g = (((o.x > 0) ? 0.25 : 0.75) * ((o.y > 0) ? 0.25 : 0.75)) * ((o.z > 0) ? 0.25 : 0.75);
            float _e126 = W[C].w;
            if (_e126 > 0.0) {
                float _e129 = s;
                float _e132 = P[C];
                s = _e129 + (g * _e132);
                float _e135 = t;
                t = _e135 + g;
            }
        }
    }
    float _e140 = t;
    if (_e140 > 0.0) {
        float _e145 = P[_e27];
        float _e146 = s;
        float _e147 = t;
        P[_e27] = _e145 + (_e146 / _e147);
        return;
    } else {
        return;
    }
}

}
